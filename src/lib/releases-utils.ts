export interface RawGitHubReleaseAsset {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
  content_type?: string;
}

export interface RawGitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at: string;
  html_url: string;
  assets: RawGitHubReleaseAsset[];
}

export interface ReleaseAssetItem {
  id: number;
  name: string;
  size: number;
  downloadCount: number;
  downloadUrl: string;
  latestStableUrl?: string;
}

export interface ReleaseEntry {
  id: number;
  tagName: string;
  title: string;
  isPrerelease: boolean;
  isLatestStable: boolean;
  publishedAt: string;
  htmlUrl: string;
  totalDownloads: number;
  assets: ReleaseAssetItem[];
}

export interface ReleaseStatsSummary {
  owner: string;
  repo: string;
  totalDownloads: number;
  totalBandwidthBytes: number;
  totalReleases: number;
  totalAssets: number;
  latestStableTag?: string;
  releases: ReleaseEntry[];
}

const OWNER_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function parseOwnerRepoInput(raw: string): { owner: string; repo: string } | null {
  const clean = (raw || '').trim();
  if (!clean) return null;

  if (OWNER_REPO_RE.test(clean)) {
    const [owner, rawRepo] = clean.split('/');
    const repo = rawRepo.replace(/\.git$/i, '');
    if (owner && repo) return { owner, repo };
  }

  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return null;
    const parts = parsed.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    return owner && repo ? { owner, repo } : null;
  } catch {
    return null;
  }
}

export function summarizeReleases(
  owner: string,
  repo: string,
  rawReleases: RawGitHubRelease[]
): ReleaseStatsSummary {
  const visible = rawReleases.filter((r) => !r.draft);
  const latestStable = visible.find((r) => !r.prerelease);
  const latestStableTag = latestStable?.tag_name;

  let totalDownloads = 0;
  let totalBandwidthBytes = 0;
  let totalAssets = 0;

  const releases: ReleaseEntry[] = visible.map((r) => {
    const isLatestStable = Boolean(latestStableTag && r.tag_name === latestStableTag);
    let releaseDownloads = 0;

    const assets: ReleaseAssetItem[] = (r.assets || []).map((a) => {
      const count = a.download_count || 0;
      const size = a.size || 0;
      releaseDownloads += count;
      totalBandwidthBytes += count * size;
      totalAssets += 1;
      return {
        id: a.id,
        name: a.name,
        size,
        downloadCount: count,
        downloadUrl: a.browser_download_url,
        latestStableUrl: isLatestStable
          ? `https://github.com/${owner}/${repo}/releases/latest/download/${encodeURIComponent(a.name)}`
          : undefined
      };
    });

    totalDownloads += releaseDownloads;

    return {
      id: r.id,
      tagName: r.tag_name,
      title: (r.name || r.tag_name).trim(),
      isPrerelease: Boolean(r.prerelease),
      isLatestStable,
      publishedAt: (r.published_at || r.created_at || '').slice(0, 10),
      htmlUrl: r.html_url,
      totalDownloads: releaseDownloads,
      assets
    };
  });

  return {
    owner,
    repo,
    totalDownloads,
    totalBandwidthBytes,
    totalReleases: releases.length,
    totalAssets,
    latestStableTag,
    releases
  };
}

export function formatLargeBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, i);
  return `${val >= 100 || i === 0 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2).replace(/\.?0+$/, '')} ${units[i]}`;
}

export interface ReleaseVelocity {
  activeDays: number;
  perDay: number;
}

export function computeReleaseVelocities(
  releases: ReleaseEntry[],
  nowMs = Date.now()
): Map<number, ReleaseVelocity> {
  const result = new Map<number, ReleaseVelocity>();
  // releases are newest -> oldest
  for (let i = 0; i < releases.length; i++) {
    const curr = releases[i];
    const startMs = parseDateMs(curr.publishedAt);
    const endMs = i > 0 ? parseDateMs(releases[i - 1].publishedAt) : nowMs;
    const activeDays =
      !Number.isNaN(startMs) && !Number.isNaN(endMs)
        ? Math.max(1, Math.round((endMs - startMs) / DAY_MS))
        : 1;
    result.set(curr.id, {
      activeDays,
      perDay: Math.round(curr.totalDownloads / activeDays)
    });
  }
  return result;
}

export type AssetFormatCategory = 'Installer' | 'Archive' | 'LinuxPkg' | 'MobilePkg' | 'Other';

export interface FormatBreakdownItem {
  format: AssetFormatCategory;
  downloads: number;
  pct: number;
  assetCount: number;
}

const INSTALLER_RE = /\.(dmg|pkg|exe|msi|msix)$/i;
const LINUX_PKG_RE = /\.(deb|rpm|appimage|snap|flatpak)$/i;
const MOBILE_PKG_RE = /\.(apk|aab|ipa)$/i;
const ARCHIVE_RE = /\.(zip|tar\.gz|tgz|tar\.xz|txz|tar\.bz2|7z|rar|gz)$/i;

export function classifyAssetFormat(fileName: string): AssetFormatCategory {
  if (INSTALLER_RE.test(fileName)) return 'Installer';
  if (LINUX_PKG_RE.test(fileName)) return 'LinuxPkg';
  if (MOBILE_PKG_RE.test(fileName)) return 'MobilePkg';
  if (ARCHIVE_RE.test(fileName)) return 'Archive';
  return 'Other';
}

export function computeFormatBreakdown(releases: ReleaseEntry[]): FormatBreakdownItem[] {
  const map = new Map<AssetFormatCategory, { downloads: number; assetCount: number }>();
  let grandTotal = 0;

  for (const rel of releases) {
    for (const asset of rel.assets) {
      const format = classifyAssetFormat(asset.name);
      const curr = map.get(format) || { downloads: 0, assetCount: 0 };
      curr.downloads += asset.downloadCount;
      curr.assetCount += 1;
      map.set(format, curr);
      grandTotal += asset.downloadCount;
    }
  }

  return [...map.entries()]
    .filter(([, v]) => v.assetCount > 0)
    .map(([format, v]) => ({
      format,
      downloads: v.downloads,
      pct: grandTotal > 0 ? Math.round((v.downloads / grandTotal) * 1000) / 10 : 0,
      assetCount: v.assetCount
    }))
    .sort((a, b) => b.downloads - a.downloads);
}

export interface ArchBreakdownItem {
  arch: 'ARM64' | 'x64' | 'Other';
  downloads: number;
  pct: number;
  assetCount: number;
}

export function computeArchBreakdown(releases: ReleaseEntry[]): ArchBreakdownItem[] {
  let arm = 0;
  let x64 = 0;
  let other = 0;
  let armAssets = 0;
  let x64Assets = 0;
  let otherAssets = 0;

  for (const rel of releases) {
    for (const a of rel.assets) {
      if (ARM64_RE.test(a.name)) {
        arm += a.downloadCount;
        armAssets += 1;
      } else if (X64_RE.test(a.name)) {
        x64 += a.downloadCount;
        x64Assets += 1;
      } else {
        other += a.downloadCount;
        otherAssets += 1;
      }
    }
  }

  const total = arm + x64 + other;
  const rows: ArchBreakdownItem[] = [
    { arch: 'ARM64', downloads: arm, assetCount: armAssets, pct: 0 },
    { arch: 'x64', downloads: x64, assetCount: x64Assets, pct: 0 },
    { arch: 'Other', downloads: other, assetCount: otherAssets, pct: 0 }
  ];

  return rows
    .filter((r) => r.assetCount > 0)
    .map((r) => ({
      ...r,
      pct: total > 0 ? Math.round((r.downloads / total) * 1000) / 10 : 0
    }))
    .sort((a, b) => b.downloads - a.downloads);
}

export type AssetPlatform = 'macOS' | 'Windows' | 'Linux' | 'Mobile' | 'Other';

export interface PlatformBreakdownItem {
  platform: AssetPlatform;
  downloads: number;
  pct: number;
  assetCount: number;
}

const MAC_RE = /(darwin|macos|mac[-_.]?os|osx|\.dmg|\.pkg)/i;
const WIN_RE = /(win32|win64|windows|mingw|\.exe|\.msi|\.msix)/i;
const LINUX_RE = /(linux|ubuntu|debian|fedora|alpine|musl|gnu|\.appimage|\.deb|\.rpm|\.snap|\.flatpak)/i;
const MOBILE_RE = /(android|ios|iphone|ipad|\.apk|\.aab|\.ipa)/i;

export function classifyAssetPlatform(fileName: string): AssetPlatform {
  if (MAC_RE.test(fileName)) return 'macOS';
  if (WIN_RE.test(fileName)) return 'Windows';
  if (LINUX_RE.test(fileName)) return 'Linux';
  if (MOBILE_RE.test(fileName)) return 'Mobile';
  return 'Other';
}

export function computePlatformBreakdown(releases: ReleaseEntry[]): PlatformBreakdownItem[] {
  const map = new Map<AssetPlatform, { downloads: number; assetCount: number }>();
  let grandTotal = 0;

  for (const rel of releases) {
    for (const asset of rel.assets) {
      const platform = classifyAssetPlatform(asset.name);
      const curr = map.get(platform) || { downloads: 0, assetCount: 0 };
      curr.downloads += asset.downloadCount;
      curr.assetCount += 1;
      map.set(platform, curr);
      grandTotal += asset.downloadCount;
    }
  }

  return [...map.entries()]
    .filter(([, v]) => v.assetCount > 0)
    .map(([platform, v]) => ({
      platform,
      downloads: v.downloads,
      pct: grandTotal > 0 ? Math.round((v.downloads / grandTotal) * 1000) / 10 : 0,
      assetCount: v.assetCount
    }))
    .sort((a, b) => b.downloads - a.downloads);
}

export type ReleaseInsightKind =
  | 'dip_anomaly'
  | 'quick_hotfix'
  | 'trend'
  | 'peak_release'
  | 'dominant_platform'
  | 'arch_split'
  | 'size_trend'
  | 'cadence';

export type ReleaseInsightTone = 'positive' | 'warning' | 'info';

export interface ReleaseInsight {
  kind: ReleaseInsightKind;
  tone: ReleaseInsightTone;
  releaseId?: number;
  tagName?: string;
  params: Record<string, string | number>;
}

const DAY_MS = 86_400_000;
const ARM64_RE = /(arm64|aarch64)/i;
const X64_RE = /(amd64|x86_64|x64|win64)/i;

function parseDateMs(isoDay: string): number {
  if (!isoDay) return NaN;
  const ms = Date.parse(`${isoDay}T00:00:00Z`);
  return Number.isNaN(ms) ? NaN : ms;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function analyzeReleases(
  summary: ReleaseStatsSummary,
  nowMs = Date.now()
): ReleaseInsight[] {
  const insights: ReleaseInsight[] = [];
  const stable = summary.releases.filter((r) => !r.isPrerelease).reverse(); // oldest -> newest

  const activeDaysByIdx = stable.map((rel, idx) => {
    const startMs = parseDateMs(rel.publishedAt);
    const endMs =
      idx < stable.length - 1 ? parseDateMs(stable[idx + 1].publishedAt) : nowMs;
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 1;
    return Math.max(1, Math.round((endMs - startMs) / DAY_MS));
  });

  // 1. Dip Anomaly: version live >= 5 days yet downloads < 45% of both neighbors
  let bestDip: {
    idx: number;
    score: number;
    dropPct: number;
  } | null = null;

  for (let i = 1; i < stable.length - 1; i++) {
    const days = activeDaysByIdx[i];
    const prev = stable[i - 1];
    const curr = stable[i];
    const next = stable[i + 1];
    const neighborMin = Math.min(prev.totalDownloads, next.totalDownloads);
    if (days >= 5 && neighborMin > 0 && curr.totalDownloads < neighborMin * 0.45) {
      const neighborAvg = (prev.totalDownloads + next.totalDownloads) / 2;
      const dropPct = Math.round((1 - curr.totalDownloads / neighborAvg) * 100);
      const score = neighborMin / Math.max(1, curr.totalDownloads);
      if (!bestDip || score > bestDip.score) {
        bestDip = { idx: i, score, dropPct };
      }
    }
  }

  if (bestDip) {
    const i = bestDip.idx;
    const prev = stable[i - 1];
    const curr = stable[i];
    const next = stable[i + 1];
    insights.push({
      kind: 'dip_anomaly',
      tone: 'warning',
      releaseId: curr.id,
      tagName: curr.tagName,
      params: {
        tag: curr.tagName,
        days: activeDaysByIdx[i],
        downloads: curr.totalDownloads.toLocaleString(),
        prevTag: prev.tagName,
        nextTag: next.tagName,
        dropPct: bestDip.dropPct
      }
    });
  }

  // 2. Quick Hotfix: superseded within <= 2 days with < 50% of median downloads
  const stableMedian = median(stable.map((r) => r.totalDownloads));
  for (let i = 0; i < stable.length - 1; i++) {
    if (bestDip && i === bestDip.idx) continue;
    const days = activeDaysByIdx[i];
    const curr = stable[i];
    const next = stable[i + 1];
    if (days <= 2 && stableMedian > 0 && curr.totalDownloads < stableMedian * 0.5) {
      insights.push({
        kind: 'quick_hotfix',
        tone: 'info',
        releaseId: curr.id,
        tagName: curr.tagName,
        params: {
          tag: curr.tagName,
          days,
          nextTag: next.tagName,
          downloads: curr.totalDownloads.toLocaleString()
        }
      });
      break;
    }
  }

  // 3. Adoption Trend (exclude newest if < 3 days old to avoid false drop)
  const eligible = stable.filter((rel, idx) => {
    if (idx !== stable.length - 1) return true;
    const publishedMs = parseDateMs(rel.publishedAt);
    if (Number.isNaN(publishedMs)) return true;
    return nowMs - publishedMs >= 3 * DAY_MS;
  });

  if (eligible.length >= 4) {
    const win = eligible.length >= 6 ? 3 : 2;
    const recentSlice = eligible.slice(-win);
    const priorSlice = eligible.slice(-win * 2, -win);
    const recentAvg =
      recentSlice.reduce((s, r) => s + r.totalDownloads, 0) / recentSlice.length;
    const priorAvg =
      priorSlice.reduce((s, r) => s + r.totalDownloads, 0) / priorSlice.length;

    if (priorAvg > 0) {
      const deltaPct = Math.round(((recentAvg - priorAvg) / priorAvg) * 100);
      const tone: ReleaseInsightTone =
        deltaPct >= 20 ? 'positive' : deltaPct <= -20 ? 'warning' : 'info';
      insights.push({
        kind: 'trend',
        tone,
        params: {
          deltaPct: Math.abs(deltaPct),
          direction: deltaPct >= 20 ? 'up' : deltaPct <= -20 ? 'down' : 'steady',
          window: win
        }
      });
    }
  }

  // 4. Peak Release
  if (summary.releases.length >= 2 && summary.totalDownloads > 0) {
    let peak = summary.releases[0];
    for (const rel of summary.releases) {
      if (rel.totalDownloads > peak.totalDownloads) peak = rel;
    }
    if (peak.totalDownloads > 0) {
      const sharePct = Math.round((peak.totalDownloads / summary.totalDownloads) * 100);
      insights.push({
        kind: 'peak_release',
        tone: 'positive',
        releaseId: peak.id,
        tagName: peak.tagName,
        params: {
          tag: peak.tagName,
          downloads: peak.totalDownloads.toLocaleString(),
          sharePct
        }
      });
    }
  }

  // 5. Dominant Platform
  const breakdown = computePlatformBreakdown(summary.releases);
  if (breakdown.length > 0 && breakdown[0].platform !== 'Other' && breakdown[0].pct >= 45) {
    insights.push({
      kind: 'dominant_platform',
      tone: 'info',
      params: {
        platform: breakdown[0].platform,
        pct: breakdown[0].pct
      }
    });
  }

  // 6. ARM64 vs x64 Architecture Split
  let armDownloads = 0;
  let x64Downloads = 0;
  for (const rel of summary.releases) {
    for (const asset of rel.assets) {
      if (ARM64_RE.test(asset.name)) armDownloads += asset.downloadCount;
      else if (X64_RE.test(asset.name)) x64Downloads += asset.downloadCount;
    }
  }
  const archTotal = armDownloads + x64Downloads;
  if (archTotal > 0 && armDownloads > 0 && x64Downloads > 0) {
    const armPct = Math.round((armDownloads / archTotal) * 100);
    insights.push({
      kind: 'arch_split',
      tone: 'info',
      params: {
        armPct,
        x64Pct: 100 - armPct
      }
    });
  }

  // 7. Binary Size Trend
  const stableWithAssets = stable.filter((r) => r.assets.some((a) => a.size > 0));
  if (stableWithAssets.length >= 3) {
    const avgAssetSize = (rel: ReleaseEntry) => {
      const sized = rel.assets.filter((a) => a.size > 0);
      return sized.reduce((s, a) => s + a.size, 0) / sized.length;
    };
    const oldAvg = avgAssetSize(stableWithAssets[0]);
    const newAvg = avgAssetSize(stableWithAssets[stableWithAssets.length - 1]);
    if (oldAvg > 0) {
      const pct = Math.round(((newAvg - oldAvg) / oldAvg) * 100);
      if (Math.abs(pct) >= 15) {
        insights.push({
          kind: 'size_trend',
          tone: pct > 0 ? 'warning' : 'positive',
          params: {
            direction: pct > 0 ? 'up' : 'down',
            pct: Math.abs(pct),
            fromSize: formatLargeBytes(oldAvg),
            toSize: formatLargeBytes(newAvg),
            count: stableWithAssets.length
          }
        });
      }
    }
  }

  // 8. Release Cadence
  if (stable.length >= 3) {
    const spans: number[] = [];
    for (let i = 0; i < stable.length - 1; i++) {
      const a = parseDateMs(stable[i].publishedAt);
      const b = parseDateMs(stable[i + 1].publishedAt);
      if (!Number.isNaN(a) && !Number.isNaN(b) && b >= a) {
        spans.push((b - a) / DAY_MS);
      }
    }
    if (spans.length >= 2) {
      const avgDays = Math.max(1, Math.round(spans.reduce((s, d) => s + d, 0) / spans.length));
      insights.push({
        kind: 'cadence',
        tone: 'info',
        params: { avgDays }
      });
    }
  }

  return insights.slice(0, 6);
}

function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildReleasesCsv(summary: ReleaseStatsSummary): string {
  const header = [
    'release_tag',
    'published_at',
    'is_prerelease',
    'asset_name',
    'platform',
    'format',
    'size_bytes',
    'downloads',
    'bandwidth_bytes',
    'download_url'
  ].join(',');

  const rows: string[] = [header];
  for (const rel of summary.releases) {
    for (const asset of rel.assets) {
      rows.push(
        [
          escapeCsvCell(rel.tagName),
          escapeCsvCell(rel.publishedAt),
          escapeCsvCell(rel.isPrerelease),
          escapeCsvCell(asset.name),
          escapeCsvCell(classifyAssetPlatform(asset.name)),
          escapeCsvCell(classifyAssetFormat(asset.name)),
          escapeCsvCell(asset.size),
          escapeCsvCell(asset.downloadCount),
          escapeCsvCell(asset.size * asset.downloadCount),
          escapeCsvCell(asset.downloadUrl)
        ].join(',')
      );
    }
  }
  return rows.join('\n');
}
