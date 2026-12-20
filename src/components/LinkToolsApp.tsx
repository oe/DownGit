import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Check, Copy, ExternalLink, Loader2, ShieldCheck, X } from 'lucide-react';
import { LOCALE_META, type Locale } from '../i18n/config';
import type { SubpageCopy } from '../i18n/subpages';
import { buildGitHubLinkOutputs } from '../lib/url';
import { formatBytes } from '../lib/zipper';

interface LinkToolsAppProps {
  locale: Locale;
  copy: SubpageCopy['converter'];
}

interface CdnCheckResult {
  status: 'idle' | 'loading' | 'ok' | 'error';
  httpStatus?: number;
  latencyMs?: number;
  sizeBytes?: number;
  sriHash?: string;
  htmlTag?: string;
  errorMessage?: string;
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
  const [cdnCheck, setCdnCheck] = useState<CdnCheckResult>({ status: 'idle' });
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

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    setCdnCheck({ status: 'idle' });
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

  const handleCheckCdn = async () => {
    if (!outputs?.jsdelivrUrl || cdnCheck.status === 'loading') return;
    setCdnCheck({ status: 'loading' });
    const start = performance.now();
    try {
      const res = await fetch(outputs.jsdelivrUrl);
      const latencyMs = Math.round(performance.now() - start);
      if (!res.ok) {
        setCdnCheck({
          status: 'error',
          httpStatus: res.status,
          latencyMs,
          errorMessage: `HTTP ${res.status}`
        });
        return;
      }
      const buf = await res.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-384', buf);
      const sriHash = `sha384-${toBase64(digest)}`;
      const htmlTag = buildSriHtmlTag(outputs.jsdelivrUrl, sriHash, outputs.decodedResPath);
      setCdnCheck({
        status: 'ok',
        httpStatus: res.status,
        latencyMs,
        sizeBytes: buf.byteLength,
        sriHash,
        htmlTag
      });
    } catch (err) {
      setCdnCheck({
        status: 'error',
        errorMessage: (err as Error)?.message || 'Network error'
      });
    }
  };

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

      {/* Output Cards */}
      {outputs && (
        <div className="space-y-3">
          {/* 1. DownGit Direct ZIP Link */}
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

          {/* 2. GitHub Raw URL */}
          {outputs.rawUrl && (
            <OutputRow
              label={copy.rawLabel}
              hint={outputs.urlType === 'blob' ? copy.rawHintBlob : copy.rawHintTree}
              value={outputs.rawUrl}
              openHref={outputs.urlType === 'blob' ? outputs.rawUrl : undefined}
              openLabel={copy.open}
              copyLabel={copiedKey === 'raw' ? copy.copied : copy.copy}
              copied={copiedKey === 'raw'}
              onCopy={() => handleCopy('raw', outputs.rawUrl!)}
            />
          )}

          {/* 3. jsDelivr CDN URL + Live Reachability & SRI Check */}
          {outputs.jsdelivrUrl && (
            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    {copy.jsdelivrLabel}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    {copy.jsdelivrHint}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {outputs.urlType === 'blob' && (
                    <button
                      type="button"
                      onClick={handleCheckCdn}
                      disabled={cdnCheck.status === 'loading'}
                      className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                      {cdnCheck.status === 'loading' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Activity className="h-3.5 w-3.5" />
                      )}
                      {cdnCheck.status === 'loading' ? copy.checkingCdn : copy.checkCdn}
                    </button>
                  )}
                  {outputs.urlType === 'blob' && (
                    <a
                      href={outputs.jsdelivrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      {copy.open}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy('jsdelivr', outputs.jsdelivrUrl!)}
                    className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                  >
                    {copiedKey === 'jsdelivr' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === 'jsdelivr' ? copy.copied : copy.copy}
                  </button>
                </div>
              </div>

              <input
                type="text"
                readOnly
                value={outputs.jsdelivrUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-2.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 font-mono text-xs text-neutral-800 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-200 dark:focus:border-neutral-600"
              />

              {cdnCheck.status === 'ok' && (
                <div className="mt-3 space-y-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>
                      {copy.cdnOk} · HTTP {cdnCheck.httpStatus} · {cdnCheck.latencyMs} ms ·{' '}
                      {formatBytes(cdnCheck.sizeBytes || 0)}
                    </span>
                  </div>

                  {cdnCheck.sriHash && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                          {copy.sriLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('sri', cdnCheck.sriHash!)}
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                          {copiedKey === 'sri' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedKey === 'sri' ? copy.copied : copy.copy}
                        </button>
                      </div>
                      <input
                        type="text"
                        readOnly
                        value={cdnCheck.sriHash}
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-full rounded border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] text-neutral-800 outline-none dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-200"
                      />
                    </div>
                  )}

                  {cdnCheck.htmlTag && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                          {copy.tagLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('tag', cdnCheck.htmlTag!)}
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                          {copiedKey === 'tag' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedKey === 'tag' ? copy.copied : copy.copy}
                        </button>
                      </div>
                      <pre className="overflow-x-auto rounded border border-neutral-200 bg-white p-2 font-mono text-[11px] text-neutral-800 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-200">
                        <code>{cdnCheck.htmlTag}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {cdnCheck.status === 'error' && (
                <p className="mt-2.5 text-xs text-rose-600 dark:text-rose-400">
                  {copy.cdnFailed}: {cdnCheck.errorMessage}
                </p>
              )}
            </div>
          )}

          {/* 4. Repository Archive ZIP */}
          <OutputRow
            label={copy.archiveLabel}
            hint={`${copy.archiveHintPrefix}${outputs.owner}/${outputs.repo}${copy.archiveHintSuffix}`}
            value={outputs.archiveUrl}
            openHref={outputs.archiveUrl}
            openLabel={copy.open}
            copyLabel={copiedKey === 'archive' ? copy.copied : copy.copy}
            copied={copiedKey === 'archive'}
            onCopy={() => handleCopy('archive', outputs.archiveUrl)}
          />

          {/* 5. git sparse-checkout Command */}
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

          {/* 6. npx degit Command */}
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
    <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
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
              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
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
        className="mt-2.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 font-mono text-xs text-neutral-800 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-200 dark:focus:border-neutral-600"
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
    <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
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
      <pre className="mt-2.5 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-100 dark:border-neutral-800">
        <code>{command}</code>
      </pre>
    </div>
  );
}
