import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  ShieldCheck,
  Terminal,
  X
} from 'lucide-react';
import { LOCALE_META, type Locale } from '../i18n/config';
import type { SubpageCopy } from '../i18n/subpages';
import { buildGitHubLinkOutputs, type CdnMirrorItem } from '../lib/url';
import { formatBytes } from '../lib/zipper';

interface LinkToolsAppProps {
  locale: Locale;
  copy: SubpageCopy['converter'];
}

type LinkToolTab = 'cdn' | 'download' | 'cli';

interface MirrorCheckResult {
  status: 'loading' | 'ok' | 'error';
  httpStatus?: number;
  latencyMs?: number;
  sizeBytes?: number;
  errorMessage?: string;
}

interface SriResult {
  sriHash: string;
  sizeBytes: number;
}

const SAMPLE_FILE_URL = 'https://github.com/lodash/lodash/blob/main/lodash.js';
const SAMPLE_FOLDER_URL = 'https://github.com/vercel/next.js/tree/canary/examples/hello-world';

function toBase64(bytes: ArrayBuffer): string {
  const arr = new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary);
}

function buildSriHtmlTag(cdnUrl: string, sriHash: string, filePath: string): string | undefined {
  const lower = filePath.toLowerCase();
  if (/\.(m?js)$/.test(lower)) {
    return `<script src="${cdnUrl}" integrity="${sriHash}" crossorigin="anonymous"></script>`;
  }
  if (/\.css$/.test(lower)) {
    return `<link rel="stylesheet" href="${cdnUrl}" integrity="${sriHash}" crossorigin="anonymous" />`;
  }
  return undefined;
}

export function LinkToolsApp({ locale, copy }: LinkToolsAppProps) {
  const [url, setUrl] = useState('');
  const [origin, setOrigin] = useState('https://downgit.evecalm.com');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LinkToolTab>('cdn');
  const [testingCdns, setTestingCdns] = useState(false);
  const [mirrorResults, setMirrorResults] = useState<Record<string, MirrorCheckResult>>({});
  const [sriResult, setSriResult] = useState<SriResult | null>(null);
  const [sriMirrorId, setSriMirrorId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el || el.value) return;
    if (window.location.hash) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('url') || params.has('repo')) return;
    if (window.matchMedia('(pointer: fine)').matches) {
      el.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (window.location.origin.startsWith('http')) {
      setOrigin(window.location.origin);
    }
    const params = new URLSearchParams(window.location.search);
    const initialUrl = (params.get('url') || '').trim();
    if (initialUrl) {
      setUrl(initialUrl);
    }
  }, []);

  const homePath = LOCALE_META[locale].homePath;
  const outputs = useMemo(
    () => buildGitHubLinkOutputs(url, origin, homePath),
    [url, origin, homePath]
  );

  // Auto-select the most relevant tab when URL type changes
  const urlType = outputs?.urlType;
  useEffect(() => {
    if (urlType === 'blob') {
      setActiveTab('cdn');
    } else if (urlType === 'tree' || urlType === '') {
      setActiveTab('download');
    }
  }, [urlType]);

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    setTestingCdns(false);
    setMirrorResults({});
    setSriResult(null);
    setSriMirrorId(null);
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleTestAllCdns = async () => {
    if (!outputs?.cdnMirrors || outputs.urlType !== 'blob' || testingCdns) return;
    setTestingCdns(true);
    setSriResult(null);
    setSriMirrorId(null);

    const initial: Record<string, MirrorCheckResult> = {};
    for (const m of outputs.cdnMirrors) {
      initial[m.id] = { status: 'loading' };
    }
    setMirrorResults(initial);

    let capturedSri: SriResult | null = null;

    await Promise.all(
      outputs.cdnMirrors.map(async (mirror: CdnMirrorItem) => {
        const start = performance.now();
        try {
          const res = await fetch(mirror.url);
          const latencyMs = Math.round(performance.now() - start);
          if (!res.ok) {
            setMirrorResults((prev) => ({
              ...prev,
              [mirror.id]: {
                status: 'error',
                httpStatus: res.status,
                latencyMs,
                errorMessage: `HTTP ${res.status}`
              }
            }));
            return;
          }

          const buf = await res.arrayBuffer();
          setMirrorResults((prev) => ({
            ...prev,
            [mirror.id]: {
              status: 'ok',
              httpStatus: res.status,
              latencyMs,
              sizeBytes: buf.byteLength
            }
          }));

          if (!capturedSri) {
            const digest = await crypto.subtle.digest('SHA-384', buf);
            const sriHash = `sha384-${toBase64(digest)}`;
            capturedSri = {
              sriHash,
              sizeBytes: buf.byteLength
            };
            setSriResult(capturedSri);
          }
        } catch (err) {
          setMirrorResults((prev) => ({
            ...prev,
            [mirror.id]: {
              status: 'error',
              errorMessage: (err as Error)?.message || copy.cdnFailed
            }
          }));
        }
      })
    );

    setTestingCdns(false);
  };

  const fastestMirrorId = useMemo(() => {
    let bestId: string | null = null;
    let bestMs = Infinity;
    for (const [id, res] of Object.entries(mirrorResults)) {
      if (res.status === 'ok' && typeof res.latencyMs === 'number' && res.latencyMs < bestMs) {
        bestMs = res.latencyMs;
        bestId = id;
      }
    }
    return bestId;
  }, [mirrorResults]);

  const activeSriMirror = useMemo(() => {
    if (!outputs?.cdnMirrors?.length) return undefined;
    const preferredId = sriMirrorId || fastestMirrorId;
    return outputs.cdnMirrors.find((m) => m.id === preferredId) || outputs.cdnMirrors[0];
  }, [outputs, sriMirrorId, fastestMirrorId]);

  const sriHtmlTag =
    sriResult && activeSriMirror && outputs
      ? buildSriHtmlTag(activeSriMirror.url, sriResult.sriHash, outputs.decodedResPath)
      : undefined;

  const targetTypeLabel = outputs
    ? outputs.urlType === 'blob'
      ? copy.typeFile
      : outputs.urlType === 'tree'
      ? copy.typeFolder
      : copy.typeRepo
    : '';

  const hasCdnTab = Boolean(outputs?.cdnMirrors && outputs.cdnMirrors.length > 0);
  const currentTab: LinkToolTab = activeTab === 'cdn' && !hasCdnTab ? 'download' : activeTab;

  return (
    <div className="space-y-4">
      {/* Input Card */}
      <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs sm:p-5 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="link-tools-input"
            className="text-xs font-medium text-neutral-600 dark:text-neutral-400"
          >
            {copy.inputLabel}
          </label>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleUrlChange(SAMPLE_FILE_URL)}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
            >
              {copy.sampleFile}
            </button>
            <button
              type="button"
              onClick={() => handleUrlChange(SAMPLE_FOLDER_URL)}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
            >
              {copy.sampleFolder}
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            ref={inputRef}
            id="link-tools-input"
            type="url"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://github.com/owner/repo/blob/main/path/to/file.js"
            className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-3.5 pr-9 font-mono text-sm text-neutral-900 shadow-2xs outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
          />
          {url && (
            <button
              type="button"
              onClick={() => handleUrlChange('')}
              aria-label={copy.clearInput}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {url.trim() && !outputs && (
          <p className="mt-2.5 text-xs text-amber-700 dark:text-amber-400">{copy.invalidUrl}</p>
        )}
      </div>

      {/* Tabbed Output Workbench */}
      {outputs && (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#141414]">
          {/* Tab Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/70 px-3 py-2 sm:px-4 dark:border-neutral-800 dark:bg-[#101010]">
            <div className="flex flex-wrap items-center gap-1" role="tablist">
              {hasCdnTab && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={currentTab === 'cdn'}
                  onClick={() => setActiveTab('cdn')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    currentTab === 'cdn'
                      ? 'bg-neutral-900 text-white shadow-2xs dark:bg-neutral-100 dark:text-neutral-950'
                      : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{copy.tabCdn}</span>
                  {outputs.urlType === 'tree' && (
                    <span
                      className={`rounded px-1.5 py-0.2 text-[10px] ${
                        currentTab === 'cdn'
                          ? 'bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {copy.prefixOnlyBadge}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'download'}
                onClick={() => setActiveTab('download')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  currentTab === 'download'
                    ? 'bg-neutral-900 text-white shadow-2xs dark:bg-neutral-100 dark:text-neutral-950'
                    : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{copy.tabDownload}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'cli'}
                onClick={() => setActiveTab('cli')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  currentTab === 'cli'
                    ? 'bg-neutral-900 text-white shadow-2xs dark:bg-neutral-100 dark:text-neutral-950'
                    : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>{copy.tabCli}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 font-medium text-neutral-700 dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-300">
                {targetTypeLabel}
              </span>
              <span className="hidden font-mono sm:inline">
                {outputs.owner}/{outputs.repo}
              </span>
            </div>
          </div>

          {/* Tab Panel: CDN & Raw */}
          {currentTab === 'cdn' && outputs.cdnMirrors && (
            <div className="p-4 sm:p-5">
              {outputs.urlType === 'tree' ? (
                <div className="mb-3.5 flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p className="leading-relaxed">{copy.folderCdnNotice}</p>
                </div>
              ) : (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {copy.jsdelivrHint}
                  </p>
                  <button
                    type="button"
                    onClick={handleTestAllCdns}
                    disabled={testingCdns}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:border-neutral-300 hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    {testingCdns ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Activity className="h-3.5 w-3.5" />
                    )}
                    {testingCdns ? copy.testingCdns : copy.testAllCdns}
                  </button>
                </div>
              )}

              <div className="divide-y divide-neutral-200/80 overflow-hidden rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                {outputs.cdnMirrors.map((mirror) => {
                  const res = mirrorResults[mirror.id];
                  const isFastest = fastestMirrorId === mirror.id;
                  return (
                    <div key={mirror.id} className="bg-white p-3 dark:bg-[#141414]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                            {mirror.label}
                          </span>
                          {mirror.region === 'cn' && (
                            <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                              {copy.cnFriendlyBadge}
                            </span>
                          )}
                          {isFastest && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {copy.fastestBadge}
                            </span>
                          )}
                          {res?.status === 'loading' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                              <Loader2 className="h-3 w-3 animate-spin" />
                            </span>
                          )}
                          {res?.status === 'ok' && (
                            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                              {res.httpStatus} · {res.latencyMs} ms
                            </span>
                          )}
                          {res?.status === 'error' && (
                            <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                              {res.errorMessage || copy.cdnFailed}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {outputs.urlType === 'blob' && (
                            <a
                              href={mirror.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2 py-1 text-[11px] font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                            >
                              {copy.open}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(mirror.id, mirror.url)}
                            className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                          >
                            {copiedKey === mirror.id ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {copiedKey === mirror.id ? copy.copied : copy.copy}
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        readOnly
                        value={mirror.url}
                        onFocus={(e) => e.currentTarget.select()}
                        className="mt-2 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-700 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300 dark:focus:border-neutral-600"
                      />
                    </div>
                  );
                })}
              </div>

              {sriResult && (
                <div className="mt-3.5 space-y-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>
                        {copy.cdnOk} · {formatBytes(sriResult.sizeBytes)}
                      </span>
                    </div>
                    {outputs.cdnMirrors && (
                      <select
                        aria-label={copy.tagLabel}
                        value={activeSriMirror?.id || ''}
                        onChange={(e) => setSriMirrorId(e.target.value)}
                        className="rounded-md border border-emerald-300/80 bg-white px-2 py-1 text-[11px] font-medium text-neutral-800 outline-none focus:border-emerald-600 dark:border-emerald-800 dark:bg-[#141414] dark:text-neutral-200"
                      >
                        {outputs.cdnMirrors.map((m) => {
                          const r = mirrorResults[m.id];
                          const suffix =
                            r?.status === 'ok' && typeof r.latencyMs === 'number'
                              ? ` (${r.latencyMs} ms)`
                              : r?.status === 'error'
                              ? ` (${r.errorMessage || copy.cdnFailed})`
                              : '';
                          return (
                            <option key={m.id} value={m.id}>
                              {m.label}
                              {suffix}
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                        {copy.sriLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('sri', sriResult.sriHash)}
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        {copiedKey === 'sri' ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedKey === 'sri' ? copy.copied : copy.copy}
                      </button>
                    </div>
                    <input
                      type="text"
                      readOnly
                      value={sriResult.sriHash}
                      onFocus={(e) => e.currentTarget.select()}
                      className="w-full rounded border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] text-neutral-800 outline-none dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-200"
                    />
                  </div>

                  {sriHtmlTag && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                          {copy.tagLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('tag', sriHtmlTag)}
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                          {copiedKey === 'tag' ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedKey === 'tag' ? copy.copied : copy.copy}
                        </button>
                      </div>
                      <pre className="overflow-x-auto rounded border border-neutral-200 bg-white p-2 font-mono text-[11px] text-neutral-800 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-200">
                        <code>{sriHtmlTag}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Panel: Download & ZIP */}
          {currentTab === 'download' && (
            <div className="space-y-3 p-4 sm:p-5">
              <OutputRow
                label={copy.downgitLabel}
                hint={copy.downgitHint}
                value={outputs.downgitUrl}
                openHref={outputs.downgitUrl}
                openLabel={copy.open}
                copyLabel={copiedKey === 'downgit' ? copy.copied : copy.copy}
                copied={copiedKey === 'downgit'}
                onCopy={() => handleCopy('downgit', outputs.downgitUrl)}
              />

              <OutputRow
                label={copy.archiveLabel}
                hint={`${copy.archiveHintPrefix}${outputs.owner}/${outputs.repo}@${outputs.branch || 'HEAD'}${copy.archiveHintSuffix}`}
                value={outputs.archiveUrl}
                openHref={outputs.archiveUrl}
                openLabel={copy.open}
                copyLabel={copiedKey === 'archive' ? copy.copied : copy.copy}
                copied={copiedKey === 'archive'}
                onCopy={() => handleCopy('archive', outputs.archiveUrl)}
              />
            </div>
          )}

          {/* Tab Panel: CLI Commands */}
          {currentTab === 'cli' && (
            <div className="space-y-3 p-4 sm:p-5">
              {outputs.curlCmd && (
                <CommandRow
                  label={copy.curlLabel}
                  hint={copy.curlHint}
                  command={outputs.curlCmd}
                  copyLabel={copiedKey === 'curl' ? copy.copied : copy.copy}
                  copied={copiedKey === 'curl'}
                  onCopy={() => handleCopy('curl', outputs.curlCmd!)}
                />
              )}

              {outputs.sparseCheckoutCmd && (
                <CommandRow
                  label={copy.sparseLabel}
                  hint={copy.sparseHint}
                  command={outputs.sparseCheckoutCmd}
                  copyLabel={copiedKey === 'sparse' ? copy.copied : copy.copy}
                  copied={copiedKey === 'sparse'}
                  onCopy={() => handleCopy('sparse', outputs.sparseCheckoutCmd!)}
                />
              )}

              {outputs.degitCmd && (
                <CommandRow
                  label={copy.degitLabel}
                  hint={copy.degitHint}
                  command={outputs.degitCmd}
                  copyLabel={copiedKey === 'degit' ? copy.copied : copy.copy}
                  copied={copiedKey === 'degit'}
                  onCopy={() => handleCopy('degit', outputs.degitCmd!)}
                />
              )}

              {!outputs.sparseCheckoutCmd && !outputs.curlCmd && (
                <CommandRow
                  label={copy.cloneLabel}
                  hint={copy.cloneHint}
                  command={outputs.gitCloneCmd}
                  copyLabel={copiedKey === 'clone' ? copy.copied : copy.copy}
                  copied={copiedKey === 'clone'}
                  onCopy={() => handleCopy('clone', outputs.gitCloneCmd)}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface OutputRowProps {
  label: string;
  hint: string;
  value: string;
  openHref?: string;
  openLabel: string;
  copyLabel: string;
  copied: boolean;
  onCopy: () => void;
}

function OutputRow({
  label,
  hint,
  value,
  openHref,
  openLabel,
  copyLabel,
  copied,
  onCopy
}: OutputRowProps) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50/40 p-3.5 dark:border-neutral-800 dark:bg-[#101010]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{label}</h2>
          <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">{hint}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {openHref && (
            <a
              href={openHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {openLabel}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copyLabel}
          </button>
        </div>
      </div>
      <input
        type="text"
        readOnly
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-2.5 w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs text-neutral-800 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-200 dark:focus:border-neutral-600"
      />
    </div>
  );
}

interface CommandRowProps {
  label: string;
  hint: string;
  command: string;
  copyLabel: string;
  copied: boolean;
  onCopy: () => void;
}

function CommandRow({ label, hint, command, copyLabel, copied, onCopy }: CommandRowProps) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50/40 p-3.5 dark:border-neutral-800 dark:bg-[#101010]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{label}</h2>
          <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">{hint}</p>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copyLabel}
        </button>
      </div>
      <pre className="mt-2.5 overflow-x-auto rounded-lg border border-neutral-200 bg-white p-2.5 font-mono text-xs text-neutral-800 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-200">
        <code>{command}</code>
      </pre>
    </div>
  );
}
