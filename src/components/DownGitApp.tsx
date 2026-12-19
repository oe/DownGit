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
import { trackEvent } from '../lib/analytics';
import {
  clearAccessInfo,
  consumeAuthSuccessFlag,
  getCurrentUser,
  getGithubAuthUrl,
  saveAuthReturnUrl
} from '../lib/auth';
import {
  buildShareableLink,
  fetchRateLimitStatus,
  getRepoArchiveUrl,
  GitHubApiError,
  parseGitHubUrl,
  parseLegacyRouteParams,
  resolveGitHubTarget,
  subscribeRateLimit
} from '../lib/github';
import { addHistoryItem, clearHistory, loadHistory } from '../lib/history';
import { buildUtmUrl, INWORDS_TOOL, isChineseLocale, TIER1_TOOLS } from '../lib/promos';
import type {
  AuthStatus,
  DownloadOptions,
  DownloadProgress,
  HistoryItem,
  PromoItem,
  RateLimitInfo,
  ResolvedTarget
} from '../lib/types';
import { downloadAndZipFiles, formatBytes } from '../lib/zipper';
import { GitHubIcon } from './GitHubIcon';
import { ThemeToggle } from './ThemeToggle';

const AuthModal = lazy(() => import('./AuthModal').then((m) => ({ default: m.AuthModal })));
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

export function DownGitApp() {
  const [url, setUrl] = useState('');
  const [options, setOptions] = useState<DownloadOptions>({
    fileName: '',
    rootDirectoryMode: 'default',
    customRootDirectory: ''
  });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    status: 'loading',
    message: 'Checking...',
    isAuthed: false
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [rateLimitHit, setRateLimitHit] = useState(false);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);

  const [progress, setProgress] = useState<DownloadProgress>(INITIAL_PROGRESS);
  const [isResolvingTree, setIsResolvingTree] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<ResolvedTarget | null>(null);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(() => new Set());

  const [shareLink, setShareLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingExecDownload, setPendingExecDownload] = useState<PendingExecutableDownload | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [showPromoCard, setShowPromoCard] = useState(false);
  const [activePromo, setActivePromo] = useState<PromoItem>(TIER1_TOOLS[0]);

  const abortRef = useRef<AbortController | null>(null);
  const isBusy =
    isResolvingTree ||
    progress.phase === 'resolving' ||
    progress.phase === 'downloading' ||
    progress.phase === 'zipping';

  const promoPool = useMemo(() => {
    return isChineseLocale() ? [...TIER1_TOOLS, INWORDS_TOOL] : TIER1_TOOLS;
  }, []);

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

    getCurrentUser().then((status) => {
      setAuthStatus(status);
      if (status.rateLimit) {
        setRateLimit(status.rateLimit);
      } else {
        fetchRateLimitStatus();
      }
    });

    if (consumeAuthSuccessFlag()) {
      trackEvent('auth_success');
      setNotice({
        tone: 'success',
        text: 'GitHub Auth connected! Higher API rate limits (5,000 req/hr) are now active.'
      });
    }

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
            text: `Shared link loaded for ${parsedLegacy.owner}/${parsedLegacy.repo}. Only download files from repositories you trust—preview files first or click "Download ZIP" to continue.`,
            actionLink: {
              label: 'Inspect on GitHub',
              href: parsedLegacy.rawUrl
            }
          });
        } else {
          setNotice({ tone: 'warning', text: 'The URL in this link is not a valid GitHub URL.' });
        }
      }
    };

    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', applyHashRoute);
    };
  }, []);

  const openAuthModal = (source: string) => {
    trackEvent('auth_modal_open', { source });
    setAuthModalOpen(true);
  };

  const handleStartAuth = (scope: '' | 'repo') => {
    saveAuthReturnUrl(window.location.href);
    window.location.href = getGithubAuthUrl(scope);
  };

  const handleSignOut = () => {
    clearAccessInfo();
    setAuthStatus({ status: 'info', message: 'Not connected', isAuthed: false });
    fetchRateLimitStatus();
    setAuthModalOpen(false);
    setNotice({ tone: 'info', text: 'Signed out from GitHub Auth.' });
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsResolvingTree(false);
    setProgress(INITIAL_PROGRESS);
    setNotice({ tone: 'info', text: 'Download cancelled.' });
  };

  const handleApiError = (err: unknown) => {
    if (err instanceof GitHubApiError) {
      if (err.code === 'aborted') {
        setNotice({ tone: 'info', text: 'Download cancelled.' });
        return;
      }
      if (err.code === 'rate_limit') {
        setRateLimitHit(true);
        setShowPromoCard(false);
        trackEvent('rate_limit_hit');
        trackEvent('download_error', { reason: 'rate_limit' });
        setNotice({ tone: 'warning', text: err.message });
        openAuthModal('rate_limit');
        return;
      }
      if (err.code === 'unauthorized') {
        setNotice({ tone: 'error', text: err.message });
        trackEvent('download_error', { reason: 'unauthorized' });
        openAuthModal('unauthorized');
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
          ? ` · ${target.apiCallsUsed} API ${target.apiCallsUsed === 1 ? 'call' : 'calls'}`
          : '';

      if (outcome.failed > 0) {
        setNotice({
          tone: 'warning',
          text: `Saved ${outcome.zipFileName} (${outcome.succeeded} files packaged, ${outcome.failed} failed${apiNote}).`
        });
      } else {
        setNotice({
          tone: 'success',
          text: `Saved ${outcome.zipFileName} — ${outcome.succeeded} file${outcome.succeeded === 1 ? '' : 's'} (${formatBytes(outcome.totalBytes)}) in ${(outcome.durationMs / 1000).toFixed(1)}s${apiNote}.`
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
        text: 'Please enter a valid GitHub repository, folder, or file URL.'
      });
      return;
    }

    // Repo root or branch root -> direct GitHub archive (HEAD or specific branch)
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

    // If we already previewed this exact URL, download selected files directly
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
        window.location.href = getRepoArchiveUrl(target.owner, target.repo, target.branch);
        pickRandomPromo();
        setShowPromoCard(true);
        setProgress({ ...INITIAL_PROGRESS, phase: 'done', completedFiles: 1, totalFiles: 1 });
        return;
      }
      if (target.files.length === 0) {
        setProgress(INITIAL_PROGRESS);
        setNotice({ tone: 'warning', text: 'This directory appears to be empty.' });
        return;
      }
      await runZipDownload(target, target.files);
    } catch (err) {
      setProgress(INITIAL_PROGRESS);
      handleApiError(err);
    }
  };

  const handlePreviewTree = async () => {
    if (isBusy) return;
    setShowPromoCard(false);
    setProgress(INITIAL_PROGRESS);

    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setNotice({
        tone: 'warning',
        text: 'Please enter a valid GitHub folder or file URL to preview.'
      });
      return;
    }
    if (!parsed.decodedResPath) {
      const repoBrowseUrl = parsed.branch
        ? `https://github.com/${parsed.owner}/${parsed.repo}/tree/${encodeURIComponent(parsed.branch)}`
        : `https://github.com/${parsed.owner}/${parsed.repo}`;
      setNotice({
        tone: 'info',
        text: 'This is a repository root URL (downloads the full repo via GitHub Archive). Open it on GitHub to pick a specific subfolder, then paste that folder link here.',
        actionLink: {
          label: 'Open on GitHub',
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
      setNotice({ tone: 'warning', text: 'Please enter a valid GitHub URL first.' });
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
      // fallback: user can select from textarea
    }
  };

  const progressPct =
    progress.totalFiles > 0
      ? Math.round(((progress.completedFiles + progress.failedFiles) / progress.totalFiles) * 100)
      : 0;

  const rateLimitResetText = useMemo(() => {
    if (!rateLimit?.resetAt || rateLimit.resetAt <= Date.now()) return null;
    const mins = Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 60000));
    return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
  }, [rateLimit]);

  const rateLimitPct =
    rateLimit && rateLimit.limit > 0
      ? Math.min(100, Math.round((rateLimit.remaining / rateLimit.limit) * 100))
      : 0;

  return (
    <div className="w-full">
      {/* Top Navigation */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <a href="/" className="flex items-center gap-2.5">
          <img
            src="/favicon.svg"
            alt="DownGit logo"
            width={28}
            height={28}
            className="h-7 w-7 rounded-lg"
          />
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              DownGit
            </span>
            <span className="hidden text-xs text-neutral-400 dark:text-neutral-500 sm:inline">
              by forthink
            </span>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <div className="group relative">
            <button
              type="button"
              onClick={() => openAuthModal('header')}
              aria-describedby="github-auth-popover"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">GitHub Auth</span>
              {rateLimit && (
                <span
                  className={`font-mono text-[11px] ${
                    rateLimit.remaining <= 10
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-neutral-400 dark:text-neutral-500'
                  }`}
                >
                  {rateLimit.remaining.toLocaleString()}/{rateLimit.limit.toLocaleString()}
                </span>
              )}
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  authStatus.status === 'success'
                    ? 'bg-emerald-500'
                    : authStatus.status === 'danger'
                    ? 'bg-rose-500'
                    : 'bg-neutral-300 dark:bg-neutral-600'
                }`}
              />
            </button>

            {/* Hover / Focus Popover Card */}
            <div
              id="github-auth-popover"
              role="tooltip"
              className="pointer-events-none absolute right-0 top-full z-40 w-72 pt-2 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
            >
              <div className="rounded-xl border border-neutral-200 bg-white p-3.5 text-left shadow-lg dark:border-neutral-800 dark:bg-[#141414]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    {authStatus.isAuthed ? 'GitHub Connected' : 'GitHub API Quota'}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                      authStatus.isAuthed
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}
                  >
                    {authStatus.isAuthed ? '5,000 / hr' : 'Free · 60 / hr'}
                  </span>
                </div>

                {rateLimit ? (
                  <div className="mt-2.5">
                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="text-neutral-500 dark:text-neutral-400">
                        Remaining
                      </span>
                      <span
                        className={`font-mono font-medium ${
                          rateLimit.remaining <= 10
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-neutral-900 dark:text-neutral-100'
                        }`}
                      >
                        {rateLimit.remaining.toLocaleString()} / {rateLimit.limit.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          rateLimit.remaining <= 10
                            ? 'bg-amber-500'
                            : authStatus.isAuthed
                            ? 'bg-emerald-500'
                            : 'bg-neutral-900 dark:bg-neutral-200'
                        }`}
                        style={{ width: `${Math.max(2, rateLimitPct)}%` }}
                      />
                    </div>
                    {rateLimitResetText && (
                      <p className="mt-1 text-[11px] text-neutral-400 dark:text-neutral-500">
                        Resets in {rateLimitResetText}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] text-neutral-400 dark:text-neutral-500">
                    Checking live GitHub API quota...
                  </p>
                )}

                <div className="mt-2.5 border-t border-neutral-100 pt-2.5 text-[11px] leading-relaxed text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                  {authStatus.isAuthed ? (
                    <p>
                      Authenticated as <span className="font-medium text-neutral-900 dark:text-neutral-100">{authStatus.message}</span>. Click to manage permissions or sign out.
                    </p>
                  ) : (
                    <p>
                      Connect GitHub to raise the limit from <span className="font-medium text-neutral-900 dark:text-neutral-100">60</span> to <span className="font-medium text-neutral-900 dark:text-neutral-100">5,000 req/hr</span> and download private repos.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero + Workbench */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-100">
            Download any GitHub folder or file as ZIP
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            Paste a GitHub directory or file link to package it directly in your browser—no git clone, no server uploads, and instant shareable download links.
          </p>
        </div>

        {/* Main Workbench Card */}
        <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-4 shadow-2xs sm:p-5 dark:border-neutral-800 dark:bg-[#141414]">
          <label htmlFor="github-url-input" className="sr-only">
            GitHub folder or file URL
          </label>
          <div className="relative">
            <input
              id="github-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setPreviewTarget(null);
                setPendingExecDownload(null);
                setShowPromoCard(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleDirectDownload();
              }}
              placeholder="https://github.com/owner/repo/tree/main/path/to/folder"
              className="w-full rounded-lg border border-neutral-300 bg-neutral-50 py-2.5 pl-3.5 pr-9 font-mono text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white dark:border-neutral-700 dark:bg-[#0d0d0d] dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-neutral-400"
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
                aria-label="Clear URL"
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
              Download ZIP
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
              Preview Files
            </button>

            <button
              type="button"
              onClick={handleCreateShareLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <Link2 className="h-4 w-4" />
              Share Link
            </button>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Options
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
                  Custom ZIP filename (optional)
                </label>
                <input
                  id="opt-filename"
                  type="text"
                  value={options.fileName}
                  onChange={(e) => setOptions({ ...options, fileName: e.target.value })}
                  placeholder="e.g. my-icons"
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600"
                />
              </div>

              <div>
                <label
                  htmlFor="opt-rootdir"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400"
                >
                  Root folder inside ZIP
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
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:focus:border-neutral-600"
                  >
                    <option value="default">Default (folder name)</option>
                    <option value="none">None (flatten root)</option>
                    <option value="custom">Custom name</option>
                  </select>
                  {options.rootDirectoryMode === 'custom' && (
                    <input
                      type="text"
                      value={options.customRootDirectory}
                      onChange={(e) =>
                        setOptions({ ...options, customRootDirectory: e.target.value })
                      }
                      placeholder="Folder name"
                      className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600"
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
                  This download contains{' '}
                  <strong className="font-semibold">
                    {pendingExecDownload.execFiles.length} executable file
                    {pendingExecDownload.execFiles.length === 1 ? '' : 's'}
                  </strong>{' '}
                  (
                  {pendingExecDownload.execFiles
                    .slice(0, 3)
                    .map((f) => f.relativePath.split('/').pop())
                    .join(', ')}
                  {pendingExecDownload.execFiles.length > 3 ? ', …' : ''}). Only download and run
                  files from GitHub repositories you trust.
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingExecDownload(null)}
                  className="rounded-lg border border-amber-300/80 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runZipDownload(pendingExecDownload.target, pendingExecDownload.files, true)
                  }
                  className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                >
                  Download anyway
                </button>
              </div>
            </div>
          )}

          {/* Rate Limit Alert */}
          {rateLimitHit && (
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  GitHub API rate limit reached (60 req/hr anonymous). Connect GitHub Auth to unlock 5,000 req/hr.
                </span>
              </div>
              <button
                type="button"
                onClick={() => openAuthModal('rate_limit_banner')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                Sign in with GitHub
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
                  {progress.phase === 'resolving' && 'Fetching repository tree from GitHub...'}
                  {progress.phase === 'downloading' &&
                    `Downloading ${progress.completedFiles} / ${progress.totalFiles} files (${formatBytes(progress.downloadedBytes)})`}
                  {progress.phase === 'zipping' && 'Compressing ZIP archive locally...'}
                </span>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                >
                  Cancel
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
                Try{' '}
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
                aria-label="Dismiss suggestion"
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
                  Direct Download Link (compatible with legacy DownGit URLs)
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy'}
                </button>
              </div>
              <input
                type="text"
                readOnly
                value={shareLink}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs text-neutral-700 outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200"
              />
            </div>
          )}

          {/* Recent Local History — hidden while Preview Files is open so the file list sits right under the action buttons */}
          {history.length > 0 && !previewTarget && (
            <div className="mt-4 border-t border-neutral-100 pt-3.5 dark:border-neutral-800/80">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <Clock className="h-3.5 w-3.5" />
                  Recent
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
                  Clear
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
                      setNotice(null);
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

        {/* Interactive File Tree Preview — sits directly under the workbench card with zero distractions in between */}
        {previewTarget && previewTarget.files.length > 0 && (
          <Suspense fallback={null}>
            <FileTreePreview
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

      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            open={authModalOpen}
            authStatus={authStatus}
            rateLimit={rateLimit}
            onClose={() => setAuthModalOpen(false)}
            onStartAuth={handleStartAuth}
            onSignOut={handleSignOut}
          />
        </Suspense>
      )}
    </div>
  );
}
