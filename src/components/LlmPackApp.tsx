import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileText, Loader2, Sparkles, X } from 'lucide-react';
import type { Locale } from '../i18n/config';
import type { LlmPackCopy } from '../i18n/tools';
import { requestOpenAuthModal } from '../lib/auth';
import { GitHubApiError, parseGitHubUrl, resolveGitHubTarget } from '../lib/github';
import {
  estimateTokens,
  formatLlmPackMarkdown,
  isLikelyBinaryPath,
  isLockOrGeneratedFile
} from '../lib/llm-pack';
import { fetchFileBytes, formatBytes } from '../lib/zipper';

interface LlmPackAppProps {
  locale: Locale;
  copy: LlmPackCopy;
}

interface PackResult {
  markdown: string;
  fileName: string;
  includedCount: number;
  skippedCount: number;
  tokens: number;
  bytes: number;
}

const SAMPLE_FOLDER_URL = 'https://github.com/vercel/next.js/tree/canary/examples/hello-world';
const SAMPLE_LIB_URL = 'https://github.com/oe/DownGit/tree/master/src/lib';
const CONCURRENCY = 6;
const PREVIEW_CHAR_LIMIT = 12_000;

export function LlmPackApp({ locale, copy }: LlmPackAppProps) {
  const [url, setUrl] = useState('');
  const [skipLockfiles, setSkipLockfiles] = useState(true);
  const [includeTree, setIncludeTree] = useState(true);
  const [maxFileSizeKb, setMaxFileSizeKb] = useState(100);

  const [isPacking, setIsPacking] = useState(false);
  const [phaseText, setPhaseText] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<{ message: string; showAuthLink?: boolean } | null>(null);
  const [result, setResult] = useState<PackResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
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
    const params = new URLSearchParams(window.location.search);
    const initialUrl = (params.get('url') || '').trim();
    if (initialUrl) {
      setUrl(initialUrl);
    }
  }, []);

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsPacking(false);
    setProgress(null);
    setPhaseText('');
  };

  const handlePack = async () => {
    if (isPacking) return;
    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setError({ message: copy.invalidUrl });
      return;
    }
    if (!parsed.decodedResPath) {
      setError({ message: copy.repoRootWarning });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsPacking(true);
    setError(null);
    setResult(null);
    setShowFullPreview(false);
    setProgress(null);
    setPhaseText(copy.phaseResolving);

    try {
      const target = await resolveGitHubTarget(parsed, controller.signal);
      if (target.kind === 'repo') {
        setError({ message: copy.repoRootWarning });
        return;
      }

      const maxBytes = maxFileSizeKb * 1024;
      const candidates = target.files.filter((file) => {
        if (isLikelyBinaryPath(file.relativePath)) return false;
        if (skipLockfiles && isLockOrGeneratedFile(file.relativePath)) return false;
        if (file.size > maxBytes) return false;
        return true;
      });

      let skippedCount = target.files.length - candidates.length;

      if (candidates.length === 0) {
        setError({ message: copy.emptyAfterFilter });
        return;
      }

      setPhaseText(copy.phaseFetching);
      setProgress({ done: 0, total: candidates.length });

      const decoder = new TextDecoder('utf-8');
      const fetched: Array<{ relativePath: string; content: string } | null> = new Array(
        candidates.length
      ).fill(null);

      let cursor = 0;
      let done = 0;

      const worker = async () => {
        while (cursor < candidates.length) {
          if (controller.signal.aborted) {
            throw new GitHubApiError('aborted', 'Cancelled.');
          }
          const idx = cursor++;
          const file = candidates[idx];
          try {
            const bytes = await fetchFileBytes(target, file, controller.signal);
            const text = decoder.decode(bytes);
            if (text.includes('\0')) {
              skippedCount += 1;
            } else {
              fetched[idx] = { relativePath: file.relativePath, content: text };
            }
          } catch (err) {
            if ((err as Error)?.name === 'AbortError' || controller.signal.aborted) {
              throw new GitHubApiError('aborted', 'Cancelled.');
            }
            skippedCount += 1;
          } finally {
            done += 1;
            setProgress({ done, total: candidates.length });
          }
        }
      };

      const workerCount = Math.min(CONCURRENCY, candidates.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));

      if (controller.signal.aborted) return;

      const validFiles = fetched.filter(
        (item): item is { relativePath: string; content: string } => item !== null
      );

      if (validFiles.length === 0) {
        setError({ message: copy.emptyAfterFilter });
        return;
      }

      const markdown = formatLlmPackMarkdown(
        {
          owner: target.owner,
          repo: target.repo,
          branch: target.branch,
          resPath: target.resPath
        },
        validFiles,
        includeTree
      );

      const byteSize = new TextEncoder().encode(markdown).byteLength;
      setResult({
        markdown,
        fileName: `${target.rootName || target.repo}-llm-context.md`,
        includedCount: validFiles.length,
        skippedCount,
        tokens: estimateTokens(markdown),
        bytes: byteSize
      });
    } catch (err) {
      if (err instanceof GitHubApiError) {
        if (err.code === 'aborted') return;
        const showAuthLink =
          err.code === 'rate_limit' || err.code === 'unauthorized' || err.code === 'not_found';
        setError({ message: err.message, showAuthLink });
        return;
      }
      setError({ message: (err as Error)?.message || 'Failed to pack folder.' });
    } finally {
      abortRef.current = null;
      setIsPacking(false);
      setProgress(null);
      setPhaseText('');
    }
  };

  const handleCopyAll = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadMd = () => {
    if (!result) return;
    const blob = new Blob([result.markdown], { type: 'text/markdown;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = result.fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
      a.remove();
    }, 10_000);
  };

  const previewText =
    result && !showFullPreview && result.markdown.length > PREVIEW_CHAR_LIMIT
      ? result.markdown.slice(0, PREVIEW_CHAR_LIMIT)
      : result?.markdown || '';
  const isTruncated = Boolean(
    result && !showFullPreview && result.markdown.length > PREVIEW_CHAR_LIMIT
  );

  return (
    <div className="space-y-4">
      {/* Input & Options Card */}
      <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs sm:p-5 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="llm-pack-input"
            className="text-xs font-medium text-neutral-600 dark:text-neutral-400"
          >
            {copy.inputLabel}
          </label>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setUrl(SAMPLE_FOLDER_URL);
                setError(null);
              }}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
            >
              {copy.sampleFolder}
            </button>
            <button
              type="button"
              onClick={() => {
                setUrl(SAMPLE_LIB_URL);
                setError(null);
              }}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
            >
              {copy.sampleDocs}
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            ref={inputRef}
            id="llm-pack-input"
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handlePack();
            }}
            placeholder={copy.placeholder}
            className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-3.5 pr-9 font-mono text-sm text-neutral-900 shadow-2xs outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
          />
          {url && (
            <button
              type="button"
              onClick={() => {
                setUrl('');
                setError(null);
                setResult(null);
              }}
              aria-label={copy.clearInput}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Options Row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={skipLockfiles}
              onChange={(e) => setSkipLockfiles(e.target.checked)}
              className="rounded accent-neutral-900 dark:accent-neutral-100"
            />
            <span>{copy.skipLockfiles}</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={includeTree}
              onChange={(e) => setIncludeTree(e.target.checked)}
              className="rounded accent-neutral-900 dark:accent-neutral-100"
            />
            <span>{copy.includeTree}</span>
          </label>

          <label className="inline-flex items-center gap-2">
            <span>{copy.maxFileSizeLabel}:</span>
            <select
              value={maxFileSizeKb}
              onChange={(e) => setMaxFileSizeKb(Number(e.target.value))}
              className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-800 outline-none dark:border-neutral-700 dark:bg-[#0d0d0d] dark:text-neutral-200"
            >
              <option value={100}>100 KB</option>
              <option value={250}>250 KB</option>
              <option value={500}>500 KB</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPacking}
              onClick={handlePack}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
            >
              {isPacking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isPacking ? copy.packing : copy.packButton}
            </button>

            {isPacking && (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:border-neutral-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                {copy.cancel}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => requestOpenAuthModal('llm_pack_bar')}
            className="text-xs text-neutral-500 underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900 dark:text-neutral-400 dark:decoration-neutral-700 dark:hover:text-neutral-100"
          >
            {copy.goToAuth}
          </button>
        </div>

        {isPacking && (
          <div className="mt-3.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-700 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300">
            {phaseText}
            {progress && ` (${progress.done} / ${progress.total})`}
          </div>
        )}

        {error && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-300">
            <span>{error.message}</span>
            {error.showAuthLink && (
              <button
                type="button"
                onClick={() => requestOpenAuthModal('llm_pack_error')}
                className="font-medium underline underline-offset-2 hover:text-rose-950 dark:hover:text-white"
              >
                {copy.goToAuth}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Output Panel */}
      {result && (
        <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-[#141414]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3.5 dark:border-neutral-800">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-neutral-100">
                <FileText className="h-4 w-4" />
                {copy.previewHeading}
              </span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                {copy.filesIncluded}: {result.includedCount}
              </span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                {copy.filesSkipped}: {result.skippedCount}
              </span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                {copy.totalSize}: {formatBytes(result.bytes)}
              </span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                {copy.estimatedTokens}: ~{result.tokens.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? copy.copied : copy.copyAll}
              </button>
              <button
                type="button"
                onClick={handleDownloadMd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
              >
                <Download className="h-3.5 w-3.5" />
                {copy.downloadMd}
              </button>
            </div>
          </div>

          <pre className="mt-3.5 max-h-[520px] overflow-auto rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 font-mono text-xs leading-relaxed text-neutral-800 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-200">
            <code>{previewText}</code>
          </pre>

          {isTruncated && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{copy.truncatedNote}</span>
              <button
                type="button"
                onClick={() => setShowFullPreview(true)}
                className="font-medium text-neutral-900 underline underline-offset-2 dark:text-neutral-100"
              >
                {copy.showFull}
              </button>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-neutral-500 dark:text-neutral-400">{copy.authHint}</p>
    </div>
  );
}
