import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  Info,
  Loader2,
  Search,
  Share2,
  Sparkles,
  Tag,
  TrendingUp,
  X,
  Zap
} from 'lucide-react';
import type { Locale } from '../i18n/config';
import type { ReleaseStatsCopy } from '../i18n/tools';
import { requestOpenAuthModal } from '../lib/auth';
import { GitHubApiError } from '../lib/github';
import {
  analyzeReleases,
  buildReleasesCsv,
  classifyAssetFormat,
  classifyAssetPlatform,
  computeArchBreakdown,
  computeFormatBreakdown,
  computePlatformBreakdown,
  computeReleaseVelocities,
  fetchRepoReleases,
  formatLargeBytes,
  parseOwnerRepoInput,
  type AssetFormatCategory,
  type AssetPlatform,
  type ReleaseEntry,
  type ReleaseInsight,
  type ReleaseStatsSummary,
  type ReleaseVelocity
} from '../lib/releases';
import { formatBytes } from '../lib/zipper';

interface ReleaseStatsAppProps {
  locale: Locale;
  copy: ReleaseStatsCopy;
}

type PrimaryChartMode = 'bar' | 'trend';
type MetricMode = 'total' | 'velocity';
type DistTab = 'platform' | 'format' | 'arch';

const SAMPLE_REPOS = ['cli/cli', 'denoland/deno', 'yt-dlp/yt-dlp'];

const PLATFORM_BAR_CLASS: Record<AssetPlatform, string> = {
  macOS: 'bg-neutral-900 dark:bg-neutral-100',
  Windows: 'bg-sky-500 dark:bg-sky-400',
  Linux: 'bg-emerald-500 dark:bg-emerald-400',
  Mobile: 'bg-amber-500 dark:bg-amber-400',
  Other: 'bg-neutral-400 dark:bg-neutral-600'
};

const FORMAT_BAR_CLASS: Record<AssetFormatCategory, string> = {
  Installer: 'bg-neutral-900 dark:bg-neutral-100',
  Archive: 'bg-sky-500 dark:bg-sky-400',
  LinuxPkg: 'bg-emerald-500 dark:bg-emerald-400',
  MobilePkg: 'bg-amber-500 dark:bg-amber-400',
  Other: 'bg-neutral-400 dark:bg-neutral-600'
};

function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

function formatInsightMessage(
  insight: ReleaseInsight,
  templates: ReleaseStatsCopy['insights']
): string {
  let tpl = '';
  switch (insight.kind) {
    case 'dip_anomaly':
      tpl = templates.dipAnomaly;
      break;
    case 'quick_hotfix':
      tpl = templates.quickHotfix;
      break;
    case 'trend':
      tpl =
        insight.params.direction === 'up'
          ? templates.trendUp
          : insight.params.direction === 'down'
          ? templates.trendDown
          : templates.trendSteady;
      break;
    case 'peak_release':
      tpl = templates.peakRelease;
      break;
    case 'dominant_platform':
      tpl = templates.dominantPlatform;
      break;
    case 'arch_split':
      tpl = templates.archSplit;
      break;
    case 'size_trend':
      tpl = insight.params.direction === 'up' ? templates.sizeUp : templates.sizeDown;
      break;
    case 'cadence':
      tpl = templates.cadence;
      break;
  }
  return tpl.replace(/\{(\w+)\}/g, (_, key: string) =>
    insight.params[key] !== undefined ? String(insight.params[key]) : `{${key}}`
  );
}

export function ReleaseStatsApp({ copy }: ReleaseStatsAppProps) {
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState('');
  const [hidePrereleases, setHidePrereleases] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; showAuthLink?: boolean } | null>(null);
  const [summary, setSummary] = useState<ReleaseStatsSummary | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(() => new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [primaryChartMode, setPrimaryChartMode] = useState<PrimaryChartMode>('trend');
  const [metricMode, setMetricMode] = useState<MetricMode>('total');
  const [distTab, setDistTab] = useState<DistTab>('platform');
  const [hoveredRelease, setHoveredRelease] = useState<ReleaseEntry | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasData = Boolean(summary && summary.releases.length > 0);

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

  // Collapse static Hero & hide verbose subtitle once dashboard data loads
  useEffect(() => {
    const heroEl = document.getElementById('releases-hero');
    const h1El = document.getElementById('releases-h1');
    const subEl = document.getElementById('releases-subtitle');
    if (!heroEl || !h1El || !subEl) return;

    if (hasData) {
      subEl.classList.add('hidden');
      heroEl.classList.remove('mb-8');
      heroEl.classList.add('mb-3');
      h1El.classList.remove('text-2xl', 'sm:text-3xl');
      h1El.classList.add('text-lg', 'sm:text-xl');
    } else {
      subEl.classList.remove('hidden');
      heroEl.classList.remove('mb-3');
      heroEl.classList.add('mb-8');
      h1El.classList.remove('text-lg', 'sm:text-xl');
      h1El.classList.add('text-2xl', 'sm:text-3xl');
    }

    return () => {
      subEl.classList.remove('hidden');
      heroEl.classList.remove('mb-3');
      heroEl.classList.add('mb-8');
      h1El.classList.remove('text-lg', 'sm:text-xl');
      h1El.classList.add('text-2xl', 'sm:text-3xl');
    };
  }, [hasData]);

  const runFetch = async (rawInput: string) => {
    const parsed = parseOwnerRepoInput(rawInput);
    if (!parsed) {
      setError({ message: copy.invalidRepo });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setHoveredRelease(null);

    try {
      const data = await fetchRepoReleases(parsed.owner, parsed.repo, 30, controller.signal);
      setSummary(data);
      setExpandedIds(new Set(data.releases.slice(0, 2).map((r) => r.id)));
    } catch (err) {
      if (err instanceof GitHubApiError) {
        if (err.code === 'aborted') return;
        const showAuthLink =
          err.code === 'rate_limit' || err.code === 'unauthorized' || err.code === 'not_found';
        setError({ message: err.message, showAuthLink });
        return;
      }
      setError({ message: (err as Error)?.message || 'Failed to fetch releases.' });
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramRepo = (params.get('repo') || params.get('url') || '').trim();
    if (paramRepo) {
      setInput(paramRepo);
      runFetch(paramRepo);
    }
    return () => {
      abortRef.current?.abort();
    };
  }, []);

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

  const toggleRelease = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const activeSummary = useMemo<ReleaseStatsSummary | null>(() => {
    if (!summary) return null;
    if (!hidePrereleases) return summary;
    const filtered = summary.releases.filter((r) => !r.isPrerelease);
    let totalDownloads = 0;
    let totalBandwidthBytes = 0;
    let totalAssets = 0;
    for (const rel of filtered) {
      totalDownloads += rel.totalDownloads;
      totalAssets += rel.assets.length;
      for (const a of rel.assets) {
        totalBandwidthBytes += a.size * a.downloadCount;
      }
    }
    return {
      ...summary,
      releases: filtered,
      totalDownloads,
      totalBandwidthBytes,
      totalReleases: filtered.length,
      totalAssets
    };
  }, [summary, hidePrereleases]);

  const filteredReleases = useMemo(() => {
    if (!activeSummary) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return activeSummary.releases;
    return activeSummary.releases
      .map((rel) => ({
        ...rel,
        assets: rel.assets.filter((a) => a.name.toLowerCase().includes(q))
      }))
      .filter((rel) => rel.assets.length > 0);
  }, [activeSummary, filter]);

  const latestReleaseEntry = useMemo(() => {
    if (!activeSummary) return undefined;
    return activeSummary.releases.find((r) => r.isLatestStable) || activeSummary.releases[0];
  }, [activeSummary]);

  const chartReleases = useMemo(() => {
    if (!activeSummary) return [];
    return [...activeSummary.releases].slice(0, 20).reverse();
  }, [activeSummary]);

  const platformBreakdown = useMemo(() => {
    if (!activeSummary) return [];
    return computePlatformBreakdown(activeSummary.releases);
  }, [activeSummary]);

  const formatBreakdown = useMemo(() => {
    if (!activeSummary) return [];
    return computeFormatBreakdown(activeSummary.releases);
  }, [activeSummary]);

  const archBreakdown = useMemo(() => {
    if (!activeSummary) return [];
    const barClassMap = {
      ARM64: 'bg-emerald-500 dark:bg-emerald-400',
      x64: 'bg-neutral-900 dark:bg-neutral-100',
      Other: 'bg-neutral-400 dark:bg-neutral-600'
    } as const;
    return computeArchBreakdown(activeSummary.releases).map((item) => ({
      key: item.arch === 'x64' ? 'x64 / amd64' : item.arch === 'Other' ? copy.formatLabels.Other : 'ARM64',
      downloads: item.downloads,
      assetCount: item.assetCount,
      pct: item.pct,
      color: barClassMap[item.arch]
    }));
  }, [activeSummary, copy.formatLabels.Other]);

  const velocities = useMemo(() => {
    if (!activeSummary) return new Map<number, ReleaseVelocity>();
    return computeReleaseVelocities(activeSummary.releases);
  }, [activeSummary]);

  const avgVelocity = useMemo(() => {
    if (!activeSummary || activeSummary.releases.length === 0) return 0;
    let sum = 0;
    for (const rel of activeSummary.releases) {
      sum += velocities.get(rel.id)?.perDay || 0;
    }
    return Math.round(sum / activeSummary.releases.length);
  }, [activeSummary, velocities]);

  const insights = useMemo(() => {
    if (!activeSummary) return [];
    return analyzeReleases(activeSummary);
  }, [activeSummary]);

  const trendDelta = useMemo(() => {
    const t = insights.find((i) => i.kind === 'trend');
    if (!t || t.params.direction === 'steady') return null;
    return {
      direction: t.params.direction as 'up' | 'down',
      pct: Number(t.params.deltaPct)
    };
  }, [insights]);

  const focusReleaseById = (releaseId: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.add(releaseId);
      return next;
    });
    const el = document.getElementById(`release-${releaseId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleExportCsv = () => {
    if (!activeSummary) return;
    const csv = buildReleasesCsv(activeSummary);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSummary.owner}-${activeSummary.repo}-releases.csv`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 10_000);
  };

  const handleShareAnalysis = () => {
    if (!activeSummary) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?repo=${encodeURIComponent(
      `${activeSummary.owner}/${activeSummary.repo}`
    )}`;
    handleCopy('share-analysis', shareUrl);
  };

  return (
    <div className="space-y-4">
      {/* Input / Compact Dashboard Toolbar */}
      <div
        className={`rounded-xl border border-neutral-200 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#141414] ${
          hasData ? 'p-3' : 'p-4 sm:p-5'
        }`}
      >
        {!hasData && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="release-repo-input"
              className="text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              {copy.inputLabel}
            </label>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-neutral-400 dark:text-neutral-500">{copy.examplesLabel}</span>
              {SAMPLE_REPOS.map((repo) => (
                <button
                  key={repo}
                  type="button"
                  onClick={() => {
                    setInput(repo);
                    runFetch(repo);
                  }}
                  className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-200"
                >
                  {repo}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <input
              ref={inputRef}
              id="release-repo-input"
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runFetch(input);
              }}
              placeholder={copy.placeholder}
              className={`w-full rounded-lg border border-neutral-300 bg-white pl-3.5 pr-9 font-mono text-neutral-900 shadow-2xs outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15 ${
                hasData ? 'py-1.5 text-xs' : 'py-2.5 text-sm'
              }`}
            />
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setError(null);
                  setSummary(null);
                }}
                aria-label={copy.clearInput}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => runFetch(input)}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-neutral-900 font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white ${
              hasData ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
            }`}
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <BarChart3 className="h-3.5 w-3.5" />
            )}
            {loading ? copy.fetching : copy.fetchButton}
          </button>

          {hasData && activeSummary && (
            <div className="flex flex-wrap items-center gap-1.5 border-neutral-200 sm:border-l sm:pl-2 dark:border-neutral-800">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-700 transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={hidePrereleases}
                  onChange={(e) => setHidePrereleases(e.target.checked)}
                  className="rounded accent-neutral-900 dark:accent-neutral-100"
                />
                <span>{copy.hidePrereleases}</span>
              </label>

              <button
                type="button"
                onClick={handleShareAnalysis}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                {copiedKey === 'share-analysis' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'share-analysis' ? copy.copied : copy.shareAnalysis}</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{copy.exportCsv}</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/25 dark:text-rose-300">
            <span>{error.message}</span>
            {error.showAuthLink && (
              <button
                type="button"
                onClick={() => requestOpenAuthModal('releases_error')}
                className="font-medium underline underline-offset-2 hover:text-rose-950 dark:hover:text-white"
              >
                {copy.goToAuth}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {summary && summary.releases.length === 0 && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400">
          {copy.noReleases}
        </div>
      )}

      {/* Bento Dashboard */}
      {activeSummary && summary && summary.releases.length > 0 && (
        <div className="space-y-4">
          {/* 4-Column KPI Strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <span>{copy.totalDownloads}</span>
                <Download className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                  {activeSummary.totalDownloads.toLocaleString()}
                </span>
                {trendDelta && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      trendDelta.direction === 'up'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {trendDelta.direction === 'up' ? '+' : '-'}
                    {trendDelta.pct}%
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <span>{copy.totalBandwidth}</span>
                <HardDrive className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {formatLargeBytes(activeSummary.totalBandwidthBytes)}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <span>{copy.latestRelease}</span>
                <Tag className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 truncate font-mono text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                {latestReleaseEntry?.tagName || '—'}
              </p>
              {latestReleaseEntry && (
                <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                  {latestReleaseEntry.publishedAt} ·{' '}
                  {latestReleaseEntry.totalDownloads.toLocaleString()} {copy.downloadsLabel}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <span>{copy.avgVelocity}</span>
                <Zap className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                {avgVelocity.toLocaleString()}
                <span className="ml-1 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                  {copy.perDayUnit}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                {activeSummary.totalReleases} {copy.releasesCount} · {activeSummary.totalAssets}{' '}
                {copy.assetsCount}
              </p>
            </div>
          </div>

          {/* Primary Full-Width Time-Series Chart */}
          <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {copy.chartTitle}
                </span>
                <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-[11px] dark:border-neutral-800 dark:bg-[#0d0d0d]">
                  {(['trend', 'bar'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setPrimaryChartMode(mode);
                        setHoveredRelease(null);
                      }}
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        primaryChartMode === mode
                          ? 'bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-neutral-100'
                          : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                      }`}
                    >
                      {mode === 'trend' ? copy.chartTrend : copy.chartBar}
                    </button>
                  ))}
                </div>

                <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-[11px] dark:border-neutral-800 dark:bg-[#0d0d0d]">
                  {(['total', 'velocity'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMetricMode(m)}
                      className={`rounded-md px-2 py-1 font-medium transition ${
                        metricMode === m
                          ? 'bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-neutral-100'
                          : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                      }`}
                    >
                      {m === 'total' ? copy.metricTotal : copy.metricVelocity}
                    </button>
                  ))}
                </div>
              </div>

              <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
                {copy.clickBarHint}
              </span>
            </div>

            {chartReleases.length > 0 && (
              <ReleaseInteractiveChart
                mode={primaryChartMode}
                releases={chartReleases}
                velocities={velocities}
                metricMode={metricMode}
                perDayUnit={copy.perDayUnit}
                downloadsLabel={copy.downloadsLabel}
                hoveredId={hoveredRelease?.id}
                onHover={setHoveredRelease}
                onSelect={(rel) => focusReleaseById(rel.id)}
              />
            )}
          </div>

          {/* Bento Middle Row: Insights (7 cols) + Distribution (5 cols) */}
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Key Insights */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 lg:col-span-7 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                <Sparkles className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
                <span>{copy.insights.heading}</span>
              </div>

              {insights.length === 0 ? (
                <p className="text-xs text-neutral-400 dark:text-neutral-500">—</p>
              ) : (
                <ul className="space-y-2">
                  {insights.map((insight, idx) => {
                    const text = formatInsightMessage(insight, copy.insights);
                    const toneClasses =
                      insight.tone === 'warning'
                        ? 'border-amber-200/80 bg-amber-50/60 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-200'
                        : insight.tone === 'positive'
                        ? 'border-emerald-200/80 bg-emerald-50/60 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200'
                        : 'border-neutral-200/80 bg-neutral-50/70 text-neutral-700 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-300';

                    return (
                      <li
                        key={`${insight.kind}-${idx}`}
                        className={`flex flex-wrap items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${toneClasses}`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-2">
                          {insight.tone === 'warning' ? (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                          ) : insight.tone === 'positive' ? (
                            <TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400 dark:text-neutral-500" />
                          )}
                          <span>{text}</span>
                        </div>
                        {insight.releaseId && insight.tagName && (
                          <button
                            type="button"
                            onClick={() => focusReleaseById(insight.releaseId!)}
                            className="shrink-0 rounded border border-current/20 px-1.5 py-0.5 font-mono text-[11px] font-medium transition hover:bg-black/5 dark:hover:bg-white/10"
                          >
                            {insight.tagName}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Distribution Panel */}
            <div className="rounded-xl border border-neutral-200 bg-white p-4 lg:col-span-5 dark:border-neutral-800 dark:bg-[#141414]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {copy.distributionTitle}
                </span>
                <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-[11px] dark:border-neutral-800 dark:bg-[#0d0d0d]">
                  {(['platform', 'format', 'arch'] as const).map((tab) => {
                    const label =
                      tab === 'platform'
                        ? copy.chartPlatforms
                        : tab === 'format'
                        ? copy.chartFormats
                        : copy.chartArch;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setDistTab(tab)}
                        className={`rounded-md px-2 py-0.5 font-medium transition ${
                          distTab === tab
                            ? 'bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-neutral-100'
                            : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {distTab === 'platform' && (
                <BreakdownList
                  items={platformBreakdown.map((i) => ({
                    key: i.platform,
                    label: i.platform,
                    assetCount: i.assetCount,
                    downloads: i.downloads,
                    pct: i.pct,
                    barClass: PLATFORM_BAR_CLASS[i.platform]
                  }))}
                />
              )}

              {distTab === 'format' && (
                <BreakdownList
                  items={formatBreakdown.map((i) => ({
                    key: i.format,
                    label: copy.formatLabels[i.format],
                    assetCount: i.assetCount,
                    downloads: i.downloads,
                    pct: i.pct,
                    barClass: FORMAT_BAR_CLASS[i.format]
                  }))}
                />
              )}

              {distTab === 'arch' && (
                <BreakdownList
                  items={archBreakdown.map((i) => ({
                    key: i.key,
                    label: i.key,
                    assetCount: i.assetCount,
                    downloads: i.downloads,
                    pct: i.pct,
                    barClass: i.color
                  }))}
                />
              )}
            </div>
          </div>

          {/* Asset Filter */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={copy.filterPlaceholder}
              className="w-full rounded-xl border border-neutral-300 bg-white py-2 pl-9 pr-3 text-xs text-neutral-800 shadow-2xs outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
            />
          </div>

          {/* Release Table Accordion */}
          {filteredReleases.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400">
              {copy.noMatchingAssets}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredReleases.map((rel) => {
                const isExpanded = Boolean(filter.trim()) || expandedIds.has(rel.id);
                const maxAssetDownloads = Math.max(
                  1,
                  ...rel.assets.map((a) => a.downloadCount)
                );
                const vel = velocities.get(rel.id);

                return (
                  <div
                    key={rel.id}
                    id={`release-${rel.id}`}
                    className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141414]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleRelease(rel.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
                        )}
                        <span className="truncate font-mono text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          {rel.tagName}
                        </span>
                        {rel.isLatestStable && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {copy.latestBadge}
                          </span>
                        )}
                        {rel.isPrerelease && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            {copy.prereleaseBadge}
                          </span>
                        )}
                        <span className="hidden text-xs text-neutral-400 sm:inline dark:text-neutral-500">
                          {rel.publishedAt}
                        </span>
                      </button>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-medium text-neutral-700 dark:text-neutral-300">
                          {rel.totalDownloads.toLocaleString()} {copy.downloadsLabel}
                          {vel && (
                            <span className="ml-1.5 text-neutral-400 dark:text-neutral-500">
                              ({vel.perDay.toLocaleString()}
                              {copy.perDayUnit})
                            </span>
                          )}
                        </span>
                        <a
                          href={rel.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                        >
                          {copy.viewOnGitHub}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    {isExpanded && rel.assets.length > 0 && (
                      <div className="overflow-x-auto border-t border-neutral-100 dark:border-neutral-800">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-neutral-100 bg-neutral-50/70 text-[11px] font-medium text-neutral-500 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:text-neutral-400">
                              <th className="px-4 py-2">{copy.tableAsset}</th>
                              <th className="hidden px-3 py-2 sm:table-cell">{copy.tableType}</th>
                              <th className="px-3 py-2 text-right">{copy.tableSize}</th>
                              <th className="px-3 py-2 text-right">{copy.tableDownloads}</th>
                              <th className="px-4 py-2 text-right">{copy.tableActions}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                            {rel.assets.map((asset) => {
                              const barPct = Math.round(
                                (asset.downloadCount / maxAssetDownloads) * 100
                              );
                              const copyId = `url-${asset.id}`;
                              const latestId = `latest-${asset.id}`;
                              const plat = classifyAssetPlatform(asset.name);
                              const fmt = classifyAssetFormat(asset.name);

                              return (
                                <tr
                                  key={asset.id}
                                  className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
                                >
                                  <td className="max-w-[260px] px-4 py-2.5">
                                    <span className="block truncate font-mono font-medium text-neutral-800 dark:text-neutral-200">
                                      {asset.name}
                                    </span>
                                  </td>
                                  <td className="hidden whitespace-nowrap px-3 py-2.5 sm:table-cell">
                                    <span className="inline-flex items-center gap-1">
                                      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                                        {plat}
                                      </span>
                                      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-500 dark:bg-neutral-800/60 dark:text-neutral-400">
                                        {fmt}
                                      </span>
                                    </span>
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                                    {formatBytes(asset.size)}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    <div className="inline-flex flex-col items-end">
                                      <span className="font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                                        {asset.downloadCount.toLocaleString()}
                                      </span>
                                      <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                                        <div
                                          className="h-full rounded-full bg-neutral-900 dark:bg-neutral-300"
                                          style={{ width: `${Math.max(3, barPct)}%` }}
                                        />
                                      </div>
                                    </div>
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleCopy(copyId, asset.downloadUrl)}
                                        className="inline-flex items-center gap-1 rounded border border-neutral-200 px-2 py-1 text-[11px] font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                      >
                                        {copiedKey === copyId ? (
                                          <Check className="h-3 w-3" />
                                        ) : (
                                          <Copy className="h-3 w-3" />
                                        )}
                                        {copiedKey === copyId ? copy.copied : copy.copyUrl}
                                      </button>

                                      {asset.latestStableUrl && (
                                        <button
                                          type="button"
                                          onClick={() => handleCopy(latestId, asset.latestStableUrl!)}
                                          className="inline-flex items-center gap-1 rounded border border-neutral-200 px-2 py-1 text-[11px] font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                        >
                                          {copiedKey === latestId ? (
                                            <Check className="h-3 w-3" />
                                          ) : (
                                            <Copy className="h-3 w-3" />
                                          )}
                                          {copiedKey === latestId ? copy.copied : copy.copyLatestUrl}
                                        </button>
                                      )}

                                      <a
                                        href={asset.downloadUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                                      >
                                        <Download className="h-3 w-3" />
                                        {copy.downloadAsset}
                                      </a>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <span>{copy.authHint}</span>
        <button
          type="button"
          onClick={() => requestOpenAuthModal('releases_hint')}
          className="font-medium underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900 dark:decoration-neutral-700 dark:hover:text-neutral-100"
        >
          {copy.goToAuth}
        </button>
      </div>
    </div>
  );
}

function BreakdownList({
  items
}: {
  items: Array<{
    key: string;
    label: string;
    assetCount: number;
    downloads: number;
    pct: number;
    barClass: string;
  }>;
}) {
  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          {items.map((item) => (
            <div
              key={item.key}
              className={item.barClass}
              style={{ width: `${Math.max(1.5, item.pct)}%` }}
              title={`${item.label}: ${item.pct}%`}
            />
          ))}
        </div>
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.key} className="text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
                <span className={`h-2 w-2 shrink-0 rounded-full ${item.barClass}`} />
                <span className="truncate">{item.label}</span>
                <span className="font-mono text-[11px] text-neutral-400">({item.assetCount})</span>
              </span>
              <span className="shrink-0 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {item.downloads.toLocaleString()}{' '}
                <span className="font-normal text-neutral-400">({item.pct}%)</span>
              </span>
            </div>
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div
                className={`h-full rounded-full ${item.barClass}`}
                style={{ width: `${Math.max(2, item.pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ReleaseInteractiveChartProps {
  mode: PrimaryChartMode;
  releases: ReleaseEntry[];
  velocities: Map<number, ReleaseVelocity>;
  metricMode: MetricMode;
  perDayUnit: string;
  downloadsLabel: string;
  hoveredId?: number;
  onHover: (rel: ReleaseEntry | null) => void;
  onSelect: (rel: ReleaseEntry) => void;
}

const CHART_W = 840;
const CHART_H = 230;
const PAD_L = 48;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;
const PLOT_W = CHART_W - PAD_L - PAD_R;
const PLOT_H = CHART_H - PAD_T - PAD_B;

function ReleaseInteractiveChart({
  mode,
  releases,
  velocities,
  metricMode,
  perDayUnit,
  downloadsLabel,
  hoveredId,
  onHover,
  onSelect
}: ReleaseInteractiveChartProps) {
  const getValue = (rel: ReleaseEntry) =>
    metricMode === 'velocity' ? velocities.get(rel.id)?.perDay || 0 : rel.totalDownloads;

  const maxVal = Math.max(1, ...releases.map(getValue));
  const count = releases.length;
  const labelStep = count > 12 ? Math.ceil(count / 10) : 1;
  const slotW = PLOT_W / Math.max(1, count);
  const barW = Math.min(34, Math.max(8, slotW * 0.62));
  const baseY = PAD_T + PLOT_H;

  const points = releases.map((rel, i) => {
    const val = getValue(rel);
    const x =
      mode === 'bar'
        ? PAD_L + i * slotW + slotW / 2
        : count === 1
        ? PAD_L + PLOT_W / 2
        : PAD_L + (i / (count - 1)) * PLOT_W;
    const y = PAD_T + PLOT_H - (val / maxVal) * PLOT_H;
    return { rel, val, x, y, i };
  });

  const hoveredPoint = points.find((p) => p.rel.id === hoveredId);
  const tooltipPct = hoveredPoint ? (hoveredPoint.x / CHART_W) * 100 : 0;
  const linePts = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts =
    points.length > 0
      ? `${points[0].x},${baseY} ${linePts} ${points[points.length - 1].x},${baseY}`
      : '';

  return (
    <div className="relative mt-3 overflow-x-auto">
      {hoveredPoint && (
        <div
          className="pointer-events-none absolute top-2 z-10 hidden rounded-lg border border-neutral-200 bg-white/95 px-2.5 py-1.5 text-[11px] shadow-md backdrop-blur-xs sm:block dark:border-neutral-700 dark:bg-[#1a1a1a]/95"
          style={{
            left: tooltipPct > 62 ? undefined : `calc(${tooltipPct}% + 10px)`,
            right: tooltipPct > 62 ? `calc(${100 - tooltipPct}% + 10px)` : undefined
          }}
        >
          <div className="flex items-center gap-1.5 font-mono font-semibold text-neutral-900 dark:text-neutral-100">
            <span>{hoveredPoint.rel.tagName}</span>
            <span className="font-normal text-neutral-400">·</span>
            <span className="font-normal text-neutral-500 dark:text-neutral-400">
              {hoveredPoint.rel.publishedAt}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-neutral-700 dark:text-neutral-300">
            {hoveredPoint.rel.totalDownloads.toLocaleString()} {downloadsLabel}
            <span className="ml-1.5 text-neutral-400">
              ({(velocities.get(hoveredPoint.rel.id)?.perDay || 0).toLocaleString()}
              {perDayUnit})
            </span>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        className="h-56 w-full min-w-[540px] select-none"
        onMouseLeave={() => onHover(null)}
      >
        <defs>
          <linearGradient id="release-trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = PAD_T + PLOT_H * (1 - ratio);
          return (
            <g key={ratio}>
              <line
                x1={PAD_L}
                y1={y}
                x2={CHART_W - PAD_R}
                y2={y}
                className="stroke-neutral-200/80 dark:stroke-neutral-800"
                strokeDasharray={ratio === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD_L - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-neutral-400 font-mono text-[10px] dark:fill-neutral-500"
              >
                {formatCompactCount(Math.round(maxVal * ratio))}
              </text>
            </g>
          );
        })}

        {mode === 'trend' && areaPts && (
          <polygon
            points={areaPts}
            fill="url(#release-trend-fill)"
            className="text-neutral-900 dark:text-neutral-100"
          />
        )}

        {mode === 'trend' && points.length > 1 && (
          <polyline
            fill="none"
            points={linePts}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-neutral-900 dark:stroke-neutral-200"
          />
        )}

        {hoveredPoint && (
          <line
            x1={hoveredPoint.x}
            y1={PAD_T}
            x2={hoveredPoint.x}
            y2={baseY}
            strokeWidth={1}
            strokeDasharray="3 3"
            className="pointer-events-none stroke-neutral-400 dark:stroke-neutral-500"
          />
        )}

        {points.map(({ rel, val, x, y, i }) => {
          const isHovered = hoveredId === rel.id;
          const showLabel = i % labelStep === 0 || i === count - 1;
          const leftBound =
            mode === 'bar'
              ? PAD_L + i * slotW
              : i === 0
              ? PAD_L
              : (points[i - 1].x + x) / 2;
          const rightBound =
            mode === 'bar'
              ? PAD_L + (i + 1) * slotW
              : i === count - 1
              ? CHART_W - PAD_R
              : (x + points[i + 1].x) / 2;
          const colW = Math.max(1, rightBound - leftBound);
          const barH = Math.max(3, (val / maxVal) * PLOT_H);

          return (
            <g
              key={rel.id}
              className="cursor-pointer"
              onMouseEnter={() => onHover(rel)}
              onClick={() => onSelect(rel)}
            >
              <rect x={leftBound} y={PAD_T} width={colW} height={PLOT_H} fill="transparent" />

              {mode === 'bar' ? (
                <rect
                  x={x - barW / 2}
                  y={PAD_T + PLOT_H - barH}
                  width={barW}
                  height={barH}
                  rx={3}
                  className={`transition-opacity ${
                    rel.isLatestStable
                      ? 'fill-emerald-500 dark:fill-emerald-400'
                      : 'fill-neutral-800 dark:fill-neutral-300'
                  } ${hoveredId && !isHovered ? 'opacity-45' : 'opacity-100'}`}
                />
              ) : (
                <>
                  {isHovered && (
                    <circle
                      cx={x}
                      cy={y}
                      r={9}
                      className={
                        rel.isLatestStable
                          ? 'fill-emerald-500/20 dark:fill-emerald-400/20'
                          : 'fill-neutral-900/15 dark:fill-neutral-100/15'
                      }
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 5 : 3.5}
                    className={
                      rel.isLatestStable
                        ? 'fill-emerald-500 stroke-white stroke-2 dark:fill-emerald-400 dark:stroke-[#141414]'
                        : 'fill-neutral-900 stroke-white stroke-2 dark:fill-neutral-100 dark:stroke-[#141414]'
                    }
                  />
                </>
              )}

              {showLabel && (
                <text
                  x={x}
                  y={CHART_H - 12}
                  textAnchor="middle"
                  className="fill-neutral-500 font-mono text-[10px] dark:fill-neutral-400"
                >
                  {rel.tagName.length > 9 ? `${rel.tagName.slice(0, 8)}…` : rel.tagName}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
