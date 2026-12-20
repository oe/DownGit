import { extractRateLimitFromHeaders } from './auth';
import { emitRateLimit, getAuthHeaders, GitHubApiError } from './github';
import {
  analyzeReleases,
  buildReleasesCsv,
  classifyAssetFormat,
  classifyAssetPlatform,
  computeArchBreakdown,
  computeFormatBreakdown,
  computePlatformBreakdown,
  computeReleaseVelocities,
  formatLargeBytes,
  parseOwnerRepoInput,
  summarizeReleases,
  type ArchBreakdownItem,
  type AssetFormatCategory,
  type AssetPlatform,
  type FormatBreakdownItem,
  type PlatformBreakdownItem,
  type RawGitHubRelease,
  type ReleaseAssetItem,
  type ReleaseEntry,
  type ReleaseInsight,
  type ReleaseInsightKind,
  type ReleaseInsightTone,
  type ReleaseStatsSummary,
  type ReleaseVelocity
} from './releases-utils';

export {
  analyzeReleases,
  buildReleasesCsv,
  classifyAssetFormat,
  classifyAssetPlatform,
  computeArchBreakdown,
  computeFormatBreakdown,
  computePlatformBreakdown,
  computeReleaseVelocities,
  formatLargeBytes,
  parseOwnerRepoInput,
  summarizeReleases,
  type ArchBreakdownItem,
  type AssetFormatCategory,
  type AssetPlatform,
  type FormatBreakdownItem,
  type PlatformBreakdownItem,
  type ReleaseAssetItem,
  type ReleaseEntry,
  type ReleaseInsight,
  type ReleaseInsightKind,
  type ReleaseInsightTone,
  type ReleaseStatsSummary,
  type ReleaseVelocity
};

export async function fetchRepoReleases(
  owner: string,
  repo: string,
  perPage = 30,
  signal?: AbortSignal
): Promise<ReleaseStatsSummary> {
  let res: Response;
  try {
    res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases?per_page=${perPage}`,
      { headers: getAuthHeaders(), signal }
    );
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new GitHubApiError('aborted', 'Request cancelled.');
    }
    throw new GitHubApiError('network', 'Network error while contacting GitHub API.');
  }

  emitRateLimit(extractRateLimitFromHeaders(res.headers));

  if (res.ok) {
    const raw = (await res.json()) as RawGitHubRelease[];
    return summarizeReleases(owner, repo, Array.isArray(raw) ? raw : []);
  }

  let bodyMessage = '';
  try {
    const errJson = (await res.json()) as { message?: string };
    bodyMessage = errJson?.message || '';
  } catch {
    // ignore
  }

  const remaining = res.headers.get('X-RateLimit-Remaining');
  const resetHeader = res.headers.get('X-RateLimit-Reset');
  const resetAt = resetHeader ? Number(resetHeader) * 1000 : undefined;

  if (res.status === 403 && (remaining === '0' || /rate limit/i.test(bodyMessage))) {
    throw new GitHubApiError(
      'rate_limit',
      'GitHub API rate limit exceeded. Connect GitHub Auth to unlock 5,000 requests/hour.',
      403,
      resetAt
    );
  }

  if (res.status === 401) {
    throw new GitHubApiError(
      'unauthorized',
      'Your GitHub token has expired or is invalid. Please sign in again.',
      401
    );
  }

  if (res.status === 404) {
    throw new GitHubApiError(
      'not_found',
      'Repository not found (404). For private repos, authorize with private repo access.',
      404
    );
  }

  throw new GitHubApiError(
    'network',
    bodyMessage || `GitHub API error (${res.status}).`,
    res.status
  );
}
