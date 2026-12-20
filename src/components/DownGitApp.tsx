import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FolderTree,
  Link2,
  Loader2,
  SlidersHorizontal,
  Trash2,
  X
} from 'lucide-react';
import type { Locale } from '../i18n/config';
import type { ClientAppCopy } from '../i18n/types';
import { trackEvent } from '../lib/analytics';
import { AUTH_STATUS_EVENT, requestOpenAuthModal } from '../lib/auth';
import {
  buildShareableLink,
  getRepoArchiveUrl,
  GitHubApiError,
  parseGitHubUrl,
  parseLegacyRouteParams,
  resolveGitHubTarget,
  subscribeRateLimit
} from '../lib/github';
import { addHistoryItem, clearHistory, loadHistory } from '../lib/history';
import { buildUtmUrl, INWORDS_TOOL, isChineseLocale } from '../lib/promos';
import type {
  DownloadOptions,
  DownloadProgress,
  HistoryItem,
  PromoItem,
  RateLimitInfo,
  ResolvedTarget
} from '../lib/types';
import { downloadAndZipFiles, formatBytes } from '../lib/zipper';
import { GitHubIcon } from './GitHubIcon';

const FileTreePreview = lazy(() =>
  import('./FileTreePreview').then((m) => ({ default: m.FileTreePreview }))
);

type NoticeTone = 'info' | 'success' | 'warning' | 'error';

interface Notice {
  tone: NoticeTone;
  text: string;
  actionLink?: {
    label: string;
    href: string;
  };
}

const INITIAL_PROGRESS: DownloadProgress = {
  phase: 'idle',
  completedFiles: 0,
  totalFiles: 0,
  failedFiles: 0,
  downloadedBytes: 0,
  totalBytes: 0
};

const EXECUTABLE_EXT_RE =
  /\.(exe|msi|bat|cmd|ps1|scr|vbs|vbe|com|pif|hta|lnk|dmg|pkg|apk)$/i;

interface PendingExecutableDownload {
  target: ResolvedTarget;
  files: ResolvedTarget['files'];
  execFiles: ResolvedTarget['files'];
}

interface DownGitAppProps {
  locale?: Locale;
  copy: ClientAppCopy;
  promos: PromoItem[];
}

export function DownGitApp({ locale = 'en', copy, promos }: DownGitAppProps) {
  const wb = copy.workbench;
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

  const [url, setUrl] = useState('');
  const [options, setOptions] = useState<DownloadOptions>({
    fileName: '',
    rootDirectoryMode: 'default',
    customRootDirectory: ''
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [rateLimitHit, setRateLimitHit] = useState(false);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);

  const [progress, setProgress] = useState<DownloadProgress>(INITIAL_PROGRESS);
  const [isResolvingTree, setIsResolvingTree] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<ResolvedTarget | null>(null);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(() => new Set());

  const [shareLink, setShareLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingExecDownload, setPendingExecDownload] = useState<PendingExecutableDownload | null>(
    null
  );
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [showPromoCard, setShowPromoCard] = useState(false);
  const [activePromo, setActivePromo] = useState<PromoItem>(promos[0]);

  const abortRef = useRef<AbortController | null>(null);
  const isBusy =
    isResolvingTree ||
    progress.phase === 'resolving' ||
    progress.phase === 'downloading' ||
    progress.phase === 'zipping';

  const promoPool = useMemo(() => {
    return locale === 'zh' || isChineseLocale() ? [...promos, INWORDS_TOOL] : promos;
  }, [locale, promos]);

  const pickRandomPromo = () => {
    const idx = Math.floor(Math.random() * promoPool.length);
    setActivePromo(promoPool[idx]);
  };

  // Initial load: auth status, live rate limit, history, and 100% backward-compatible #/home?url=... parsing
  useEffect(() => {
    setHistory(loadHistory());

    const unsubscribe = subscribeRateLimit((info) => {
      setRateLimit(info);
    });

    const applyHashRoute = () => {
      const legacy = parseLegacyRouteParams(window.location.hash, window.location.search);
      if (legacy.url) {
        setUrl(legacy.url);
        if (legacy.fileName || legacy.rootDirectory) {
          setShowAdvanced(true);
          setOptions({
            fileName: legacy.fileName,
            rootDirectoryMode:
              legacy.rootDirectory === 'false'
                ? 'none'
                : legacy.rootDirectory && legacy.rootDirectory !== 'true'
                ? 'custom'
                : 'default',
            customRootDirectory:
              legacy.rootDirectory &&
              legacy.rootDirectory !== 'true' &&
              legacy.rootDirectory !== 'false'
                ? legacy.rootDirectory
                : ''
          });
        }
        const parsedLegacy = parseGitHubUrl(legacy.url);
        if (parsedLegacy) {
          setNotice({
            tone: 'warning',
            text: wb.sharedLinkNotice.replace('{repo}', `${parsedLegacy.owner}/${parsedLegacy.repo}`),
            actionLink: {
              label: wb.inspectOnGitHub,
              href: parsedLegacy.rawUrl
            }
          });
        } else {
          setNotice({ tone: 'warning', text: wb.invalidLinkUrl });
        }
      }
    };

    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);

    const onAuthStatus = (e: Event) => {
      const kind = (e as CustomEvent<{ kind?: string }>).detail?.kind;
      if (kind === 'auth_success') {
        setNotice({ tone: 'success', text: wb.authSuccessNotice });
      } else if (kind === 'signed_out') {
        setNotice({ tone: 'info', text: wb.signedOutNotice });
      }
    };
    window.addEventListener(AUTH_STATUS_EVENT, onAuthStatus);

    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', applyHashRoute);
      window.removeEventListener(AUTH_STATUS_EVENT, onAuthStatus);
    };
  }, [wb]);

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsResolvingTree(false);
    setProgress(INITIAL_PROGRESS);
    setNotice({ tone: 'info', text: wb.cancelledNotice });
  };

  const handleApiError = (err: unknown) => {
    if (err instanceof GitHubApiError) {
      if (err.code === 'aborted') {
        setNotice({ tone: 'info', text: wb.cancelledNotice });
        return;
      }
      if (err.code === 'rate_limit') {
        setRateLimitHit(true);
        setShowPromoCard(false);
        trackEvent('rate_limit_hit');
        trackEvent('download_error', { reason: 'rate_limit' });
        setNotice({ tone: 'warning', text: err.message });
        requestOpenAuthModal('rate_limit');
        return;
      }
      if (err.code === 'unauthorized') {
        setNotice({ tone: 'error', text: err.message });
        trackEvent('download_error', { reason: 'unauthorized' });
        requestOpenAuthModal('unauthorized');
        return;
      }
      trackEvent('download_error', { reason: err.code });
      setNotice({ tone: 'error', text: err.message });
      return;
    }

    trackEvent('download_error', { reason: 'unknown' });
    setNotice({
      tone: 'error',
      text: (err as Error)?.message || 'Unexpected error while downloading from GitHub.'
    });
  };

  const runZipDownload = async (
    target: ResolvedTarget,
    filesToZip = target.files,
    skipExecWarning = false
  ) => {
    if (!skipExecWarning) {
      const execFiles = filesToZip.filter((f) => EXECUTABLE_EXT_RE.test(f.relativePath));
      if (execFiles.length > 0) {
        setProgress(INITIAL_PROGRESS);
        setPendingExecDownload({ target, files: filesToZip, execFiles });
        return;
      }
    }

    setPendingExecDownload(null);
    const controller = new AbortController();
    abortRef.current = controller;

    setShowPromoCard(false);
    setRateLimitHit(false);
    setNotice(null);

    trackEvent('download_start', { kind: target.kind, file_count: filesToZip.length });

    try {
      const outcome = await downloadAndZipFiles(
        target,
        filesToZip,
        options,
        (p) => setProgress(p),
        controller.signal
      );

      setHistory(
        addHistoryItem(
          url.trim(),
          `${target.owner}/${target.repo}${target.resPath ? `/${target.resPath}` : ''}`,
          target.kind
        )
      );

      trackEvent('download_complete', {
        kind: target.kind,
        file_count: outcome.succeeded,
        failed_count: outcome.failed,
        duration_ms: outcome.durationMs
      });

      pickRandomPromo();
      setShowPromoCard(true);

      const apiNote =
        target.apiCallsUsed > 0
          ? ` · ${target.apiCallsUsed} ${target.apiCallsUsed === 1 ? wb.apiCallWord : wb.apiCallsWord}`
          : '';

      if (outcome.failed > 0) {
        setNotice({
          tone: 'warning',
          text: `${wb.savedPrefix} ${outcome.zipFileName} (${outcome.succeeded} ${wb.filesWord}, ${outcome.failed} ${wb.failedWord}${apiNote}).`
        });
      } else {
        setNotice({
          tone: 'success',
          text: `${wb.savedPrefix} ${outcome.zipFileName} — ${outcome.succeeded} ${
            outcome.succeeded === 1 ? wb.fileWord : wb.filesWord
          } (${formatBytes(outcome.totalBytes)}) · ${(outcome.durationMs / 1000).toFixed(1)}s${apiNote}.`
        });
      }
    } catch (err) {
      setProgress(INITIAL_PROGRESS);
      handleApiError(err);
    } finally {
      abortRef.current = null;
    }
  };

  const handleDirectDownload = async () => {
    if (isBusy) return;
    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setNotice({
        tone: 'warning',
        text: wb.invalidGitHubUrl
      });
      return;
    }

    if (!parsed.decodedResPath) {
      const archiveUrl = getRepoArchiveUrl(parsed.owner, parsed.repo, parsed.branch);
      pickRandomPromo();
      setShowPromoCard(true);
      setProgress({ ...INITIAL_PROGRESS, phase: 'done', completedFiles: 1, totalFiles: 1 });
      setHistory(addHistoryItem(parsed.rawUrl, `${parsed.owner}/${parsed.repo}`, 'repo'));
      trackEvent('download_start', { kind: 'repo' });
      trackEvent('download_complete', { kind: 'repo', file_count: 1, failed_count: 0, duration_ms: 0 });
      window.location.href = archiveUrl;
      return;
    }

    if (
      previewTarget &&
      previewTarget.owner === parsed.owner &&
      previewTarget.repo === parsed.repo &&
      previewTarget.resPath === parsed.decodedResPath &&
      selectedPaths.size > 0
    ) {
      const chosen = previewTarget.files.filter((f) => selectedPaths.has(f.relativePath));
      await runZipDownload(previewTarget, chosen);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setRateLimitHit(false);
    setShowPromoCard(false);
    setNotice(null);
    setProgress({ ...INITIAL_PROGRESS, phase: 'resolving' });

    try {
      const target = await resolveGitHubTarget(parsed, controller.signal);
      if (target.kind === 'repo') {
        abortRef.current = null;
        window.location.href = getRepoArchiveUrl(target.owner, target.repo, target.branch);
        pickRandomPromo();
        setShowPromoCard(true);
        setProgress({ ...INITIAL_PROGRESS, phase: 'done', completedFiles: 1, totalFiles: 1 });
        return;
      }
      if (target.files.length === 0) {
        abortRef.current = null;
        setProgress(INITIAL_PROGRESS);
        setNotice({ tone: 'warning', text: wb.emptyDir });
        return;
      }
      await runZipDownload(target, target.files);
    } catch (err) {
      abortRef.current = null;
      setProgress(INITIAL_PROGRESS);
      handleApiError(err);
    }
  };

  const handlePreviewTree = async () => {
    if (isBusy) return;
    setShowPromoCard(false);
    setPendingExecDownload(null);
    setProgress(INITIAL_PROGRESS);

    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setNotice({
        tone: 'warning',
        text: wb.invalidPreviewUrl
      });
      return;
    }
    if (!parsed.decodedResPath) {
      const repoBrowseUrl = parsed.branch
        ? `https://github.com/${parsed.owner}/${parsed.repo}/tree/${encodeURIComponent(parsed.branch)}`
        : `https://github.com/${parsed.owner}/${parsed.repo}`;
      setNotice({
        tone: 'info',
        text: wb.repoRootNotice,
        actionLink: {
          label: wb.openOnGitHub,
          href: repoBrowseUrl
        }
      });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsResolvingTree(true);
    setRateLimitHit(false);
    setNotice(null);

    try {
      const target = await resolveGitHubTarget(parsed, controller.signal);
      setPreviewTarget(target);
      setSelectedPaths(new Set(target.files.map((f) => f.relativePath)));
      trackEvent('preview_tree', { file_count: target.files.length, used_trees_api: target.usedTreesApi });
    } catch (err) {
      handleApiError(err);
    } finally {
      setIsResolvingTree(false);
      abortRef.current = null;
    }
  };

  const handleCreateShareLink = () => {
    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setNotice({ tone: 'warning', text: wb.invalidShareUrl });
      return;
    }
    const link = buildShareableLink(parsed.rawUrl, options);
    setShareLink(link);
    setCopiedLink(false);
    trackEvent('create_share_link');
  };

  const handleCopyShareLink = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // fallback: user can select from input
    }
  };

  const progressPct =
    progress.totalFiles > 0
      ? Math.round(((progress.completedFiles + progress.failedFiles) / progress.totalFiles) * 100)
      : 0;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-100">
            {copy.hero.h1}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            {copy.hero.subtitle}
          </p>
        </div>

        {/* Main Workbench Card */}
        <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs sm:p-5 dark:border-neutral-800 dark:bg-[#141414]">
          <label htmlFor="github-url-input" className="sr-only">
            {wb.inputAriaLabel}
          </label>
          <div className="relative">
            <input
              ref={inputRef}
              id="github-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setPreviewTarget(null);
                setShareLink('');
                setCopiedLink(false);
                setPendingExecDownload(null);
                setShowPromoCard(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleDirectDownload();
              }}
              placeholder={wb.placeholder}
              className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-3.5 pr-9 font-mono text-sm text-neutral-900 shadow-2xs outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
            />
            {url && (
              <button
                type="button"
                onClick={() => {
                  setUrl('');
                  setPreviewTarget(null);
                  setShareLink('');
                  setNotice(null);
                  setPendingExecDownload(null);
                  setShowPromoCard(false);
                  setProgress(INITIAL_PROGRESS);
                }}
                aria-label={wb.clearUrl}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleDirectDownload}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
            >
              {isBusy && !isResolvingTree ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {wb.downloadZip}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={handlePreviewTree}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              {isResolvingTree ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FolderTree className="h-4 w-4" />
              )}
              {wb.previewFiles}
            </button>

            <button
              type="button"
              onClick={handleCreateShareLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Link2 className="h-4 w-4" />
              {wb.shareLink}
            </button>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {wb.options}
              {showAdvanced ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Collapsible Advanced Options */}
          {showAdvanced && (
            <div className="mt-3.5 grid gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 sm:grid-cols-2 dark:border-neutral-800 dark:bg-[#0d0d0d]">
              <div>
                <label
                  htmlFor="opt-filename"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400"
                >
                  {wb.customFilenameLabel}
                </label>
                <input
                  id="opt-filename"
                  type="text"
                  value={options.fileName}
                  onChange={(e) => setOptions({ ...options, fileName: e.target.value })}
                  placeholder={wb.customFilenamePlaceholder}
                  className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
                />
              </div>

              <div>
                <label
                  htmlFor="opt-rootdir"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400"
                >
                  {wb.rootDirLabel}
                </label>
                <div className="mt-1 flex gap-2">
                  <select
                    id="opt-rootdir"
                    value={options.rootDirectoryMode}
                    onChange={(e) =>
                      setOptions({
                        ...options,
                        rootDirectoryMode: e.target.value as DownloadOptions['rootDirectoryMode']
                      })
                    }
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-100 dark:focus:border-neutral-400 dark:focus:bg-[#181818]"
                  >
                    <option value="default">{wb.rootDirDefault}</option>
                    <option value="none">{wb.rootDirNone}</option>
                    <option value="custom">{wb.rootDirCustom}</option>
                  </select>
                  {options.rootDirectoryMode === 'custom' && (
                    <input
                      type="text"
                      value={options.customRootDirectory}
                      onChange={(e) =>
                        setOptions({ ...options, customRootDirectory: e.target.value })
                      }
                      placeholder={wb.rootDirCustomPlaceholder}
                      className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Executable File Safety Confirmation */}
          {pendingExecDownload && (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex min-w-0 flex-1 items-start gap-2 leading-relaxed">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  {wb.execWarningPrefix}{' '}
                  <strong className="font-semibold">
                    {pendingExecDownload.execFiles.length}{' '}
                    {pendingExecDownload.execFiles.length === 1 ? wb.fileWord : wb.filesWord}
                  </strong>{' '}
                  (
                  {pendingExecDownload.execFiles
                    .slice(0, 3)
                    .map((f) => f.relativePath.split('/').pop())
                    .join(', ')}
                  {pendingExecDownload.execFiles.length > 3 ? ', …' : ''}). {wb.execWarningSuffix}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingExecDownload(null)}
                  className="rounded-lg border border-amber-300/80 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  {wb.cancel}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runZipDownload(pendingExecDownload.target, pendingExecDownload.files, true)
                  }
                  className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                >
                  {wb.downloadAnyway}
                </button>
              </div>
            </div>
          )}

          {/* Rate Limit Alert */}
          {rateLimitHit && (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{wb.rateLimitBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => requestOpenAuthModal('rate_limit_banner')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                {wb.signInWithGitHub}
              </button>
            </div>
          )}

          {/* Status Notice (with optional 1-click GitHub action button) */}
          {notice && !rateLimitHit && (
            <div
              className={`mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                notice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/25 dark:text-emerald-300'
                  : notice.tone === 'warning'
                  ? 'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/25 dark:text-amber-200'
                  : notice.tone === 'error'
                  ? 'border-rose-200 bg-rose-50/70 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-300'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-300'
              }`}
            >
              <span className="min-w-0 flex-1">{notice.text}</span>
              {notice.actionLink && (
                <a
                  href={notice.actionLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-200 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  {notice.actionLink.label}
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              )}
            </div>
          )}

          {/* Progress Bar + Cancel */}
          {(progress.phase === 'resolving' ||
            progress.phase === 'downloading' ||
            progress.phase === 'zipping') && (
            <div className="mt-3.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-neutral-700 dark:text-neutral-200">
                  {progress.phase === 'resolving' && wb.resolving}
                  {progress.phase === 'downloading' &&
                    `${wb.downloadingLabel} ${progress.completedFiles} / ${progress.totalFiles} (${formatBytes(progress.downloadedBytes)})`}
                  {progress.phase === 'zipping' && wb.zipping}
                </span>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                >
                  {wb.cancel}
                </button>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className={`h-full rounded-full bg-neutral-900 transition-all duration-200 dark:bg-neutral-100 ${
                    progress.phase === 'resolving' || progress.phase === 'zipping'
                      ? 'w-full animate-pulse'
                      : ''
                  }`}
                  style={
                    progress.phase === 'downloading'
                      ? { width: `${Math.max(4, progressPct)}%` }
                      : undefined
                  }
                />
              </div>
            </div>
          )}

          {/* Subtle post-download suggestion (never interrupts Preview Files) */}
          {showPromoCard && progress.phase === 'done' && !previewTarget && (
            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-400">
              <p className="min-w-0 flex-1 leading-relaxed">
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {activePromo.headline}
                </span>{' '}
                {copy.ui.tryLabel}{' '}
                <a
                  href={buildUtmUrl(activePromo.baseUrl, 'download_card', activePromo.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('promo_click', {
                      slot: 'download_card',
                      app_slug: activePromo.slug
                    })
                  }
                  className="font-medium text-neutral-900 underline decoration-neutral-400 underline-offset-2 hover:decoration-neutral-900 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
                >
                  {activePromo.name}
                </a>{' '}
                — {activePromo.desc}
              </p>
              <button
                type="button"
                onClick={() => setShowPromoCard(false)}
                aria-label={copy.ui.dismissSuggestion}
                className="shrink-0 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Generated Share Link */}
          {shareLink && (
            <div className="mt-3.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-[#0d0d0d]">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  {wb.directDownloadLinkLabel}
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedLink ? wb.copied : wb.copy}
                </button>
              </div>
              <input
                type="text"
                readOnly
                value={shareLink}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs text-neutral-700 outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-100 dark:focus:border-neutral-500"
              />
            </div>
          )}

          {/* Recent Local History — hidden while Preview Files is open */}
          {history.length > 0 && !previewTarget && (
            <div className="mt-4 border-t border-neutral-100 pt-3.5 dark:border-neutral-800/80">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <Clock className="h-3.5 w-3.5" />
                  {wb.recent}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearHistory();
                    setHistory([]);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-neutral-400 transition hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                  {wb.clear}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {history.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      setUrl(item.url);
                      setPreviewTarget(null);
                      setShareLink('');
                      setCopiedLink(false);
                      setNotice(null);
                      setPendingExecDownload(null);
                      setShowPromoCard(false);
                    }}
                    className="max-w-[340px] truncate rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11px] text-neutral-600 transition hover:border-neutral-400 hover:bg-white hover:text-neutral-900 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                    title={item.url}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive File Tree Preview */}
        {previewTarget && previewTarget.files.length > 0 && (
          <Suspense fallback={null}>
            <FileTreePreview
              copy={copy.fileTree}
              apiCallWord={wb.apiCallWord}
              apiCallsWord={wb.apiCallsWord}
              target={previewTarget}
              rateLimit={rateLimit}
              selectedPaths={selectedPaths}
              onChangeSelected={setSelectedPaths}
              onDownloadSelected={() => {
                const chosen = previewTarget.files.filter((f) =>
                  selectedPaths.has(f.relativePath)
                );
                runZipDownload(previewTarget, chosen);
              }}
              isBusy={isBusy}
            />
          </Suspense>
        )}
      </section>
  );
}
