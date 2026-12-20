import { extractRateLimitFromHeaders, getAccessInfo, getAccessToken } from './auth';
import type {
  ParsedGitHubUrl,
  RateLimitInfo,
  RepoFileItem,
  ResolvedTarget
} from './types';
import {
  buildShareableLink,
  encodePathSegments,
  getRepoArchiveUrl,
  isValidGitHubUrl,
  parseGitHubUrl,
  parseLegacyRouteParams,
  safeDecode,
  type LegacyRouteParams
} from './url';

export {
  buildShareableLink,
  encodePathSegments,
  getRepoArchiveUrl,
  isValidGitHubUrl,
  parseGitHubUrl,
  parseLegacyRouteParams,
  safeDecode,
  type LegacyRouteParams
};

export type GitHubErrorCode =
  | 'invalid_url'
  | 'rate_limit'
  | 'unauthorized'
  | 'not_found'
  | 'network'
  | 'aborted';

export class GitHubApiError extends Error {
  code: GitHubErrorCode;
  status?: number;
  resetAt?: number;

  constructor(code: GitHubErrorCode, message: string, status?: number, resetAt?: number) {
    super(message);
    this.name = 'GitHubApiError';
    this.code = code;
    this.status = status;
    this.resetAt = resetAt;
  }
}

type RateLimitListener = (info: RateLimitInfo) => void;
const rateLimitListeners = new Set<RateLimitListener>();

export function subscribeRateLimit(listener: RateLimitListener): () => void {
  rateLimitListeners.add(listener);
  return () => rateLimitListeners.delete(listener);
}

export function emitRateLimit(info?: RateLimitInfo): void {
  if (!info) return;
  for (const listener of rateLimitListeners) {
    try {
      listener(info);
    } catch {
      // ignore listener errors
    }
  }
}

export function clearGitHubCaches(): void {
  targetCache.clear();
  repoVisibilityCache.clear();
}

/**
 * Queries GitHub's /rate_limit endpoint, which does NOT count against the user's API quota.
 */
export async function fetchRateLimitStatus(): Promise<RateLimitInfo | null> {
  try {
    const res = await fetch('https://api.github.com/rate_limit', {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      resources?: { core?: { limit: number; remaining: number; reset: number } };
    };
    const core = data?.resources?.core;
    if (!core) return null;
    const info: RateLimitInfo = {
      limit: core.limit,
      remaining: core.remaining,
      resetAt: core.reset * 1000
    };
    emitRateLimit(info);
    return info;
  } catch {
    return null;
  }
}

export function getAuthHeaders(accept = 'application/vnd.github+json'): Record<string, string> {
  const headers: Record<string, string> = { Accept: accept };
  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function githubFetchJson<T>(
  url: string,
  signal?: AbortSignal,
  counter?: { count: number }
): Promise<T> {
  if (counter) counter.count += 1;

  let res: Response;
  try {
    res = await fetch(url, { headers: getAuthHeaders(), signal });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new GitHubApiError('aborted', 'Download cancelled.');
    }
    throw new GitHubApiError('network', 'Network error while contacting GitHub API.');
  }

  emitRateLimit(extractRateLimitFromHeaders(res.headers));

  if (res.ok) {
    return (await res.json()) as T;
  }

  let bodyMessage = '';
  try {
    const errJson = (await res.json()) as { message?: string };
    bodyMessage = errJson?.message || '';
  } catch {
    // ignore non-json error body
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
      'Repository, branch, or path not found (404). For private repos, authorize with private repo access.',
      404
    );
  }

  throw new GitHubApiError(
    'network',
    bodyMessage || `GitHub API error (${res.status}).`,
    res.status
  );
}

interface GitTreeEntry {
  path: string;
  mode: string;
  type: 'blob' | 'tree' | 'commit';
  sha: string;
  size?: number;
}

interface GitTreeResponse {
  sha: string;
  tree: GitTreeEntry[];
  truncated?: boolean;
}

interface GitHubContentItem {
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  name: string;
  path: string;
  sha: string;
  size: number;
  download_url: string | null;
}

async function resolveBranchWithSlashes(
  parsed: ParsedGitHubUrl,
  signal?: AbortSignal,
  counter?: { count: number }
): Promise<{ branch: string; decodedResPath: string } | null> {
  if (parsed.rawAfterType.length < 2) return null;
  try {
    const branches = await githubFetchJson<Array<{ name: string }>>(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/branches?per_page=100`,
      signal,
      counter
    );
    const fullAfter = parsed.rawAfterType.map((s) => safeDecode(s)).join('/');
    const sorted = [...branches].sort((a, b) => b.name.length - a.name.length);
    for (const b of sorted) {
      if (fullAfter === b.name) {
        return { branch: b.name, decodedResPath: '' };
      }
      if (fullAfter.startsWith(b.name + '/')) {
        return {
          branch: b.name,
          decodedResPath: fullAfter.slice(b.name.length + 1)
        };
      }
    }
  } catch {
    // ignore fallback failure
  }
  return null;
}

async function fetchDirViaContentsRecursive(
  owner: string,
  repo: string,
  branch: string,
  rootPath: string,
  signal?: AbortSignal,
  counter?: { count: number }
): Promise<{ files: RepoFileItem[]; isPrivate: boolean }> {
  const files: RepoFileItem[] = [];
  const queue: string[] = [rootPath];
  let isPrivate = false;

  while (queue.length > 0) {
    const currentDir = queue.pop()!;
    const encoded = encodePathSegments(currentDir);
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${encoded}?ref=${encodeURIComponent(branch)}`;
    const items = await githubFetchJson<GitHubContentItem[]>(url, signal, counter);

    for (const item of items) {
      if (item.type === 'dir') {
        queue.push(item.path);
      } else if (item.type === 'file') {
        if (item.download_url && item.download_url.includes('?token=')) {
          isPrivate = true;
        }
        const rel = rootPath ? item.path.slice(rootPath.length + 1) : item.path;
        files.push({
          relativePath: rel,
          fullPath: item.path,
          sha: item.sha,
          size: item.size || 0,
          downloadUrl: item.download_url || undefined
        });
      }
    }
  }

  return { files, isPrivate };
}

const repoVisibilityCache = new Map<string, boolean>();

async function detectIsPrivateRepo(
  owner: string,
  repo: string,
  signal?: AbortSignal,
  counter?: { count: number }
): Promise<boolean> {
  const acc = getAccessInfo();
  if (!acc?.access_token || !acc.scope || !acc.scope.includes('repo')) {
    return false;
  }
  const key = `${owner}/${repo}`;
  if (repoVisibilityCache.has(key)) {
    return repoVisibilityCache.get(key)!;
  }
  try {
    const info = await githubFetchJson<{ private?: boolean }>(
      `https://api.github.com/repos/${owner}/${repo}`,
      signal,
      counter
    );
    const isPrivate = Boolean(info.private);
    repoVisibilityCache.set(key, isPrivate);
    return isPrivate;
  } catch {
    return false;
  }
}

const TARGET_CACHE_TTL_MS = 2 * 60 * 1000;
const TARGET_CACHE_MAX_ENTRIES = 30;
const targetCache = new Map<string, { expiresAt: number; target: ResolvedTarget }>();

function getTargetCacheKey(parsed: ParsedGitHubUrl): string {
  const authScope = getAccessToken() ? 'auth' : 'anon';
  return `${authScope}::${parsed.owner}/${parsed.repo}/${parsed.urlType}/${parsed.branch}/${parsed.decodedResPath}`;
}

export async function resolveGitHubTarget(
  parsed: ParsedGitHubUrl,
  signal?: AbortSignal
): Promise<ResolvedTarget> {
  if (!parsed.decodedResPath) {
    return {
      kind: 'repo',
      owner: parsed.owner,
      repo: parsed.repo,
      branch: parsed.branch,
      resPath: '',
      rootName: parsed.repo,
      isPrivate: false,
      files: [],
      usedTreesApi: false,
      apiCallsUsed: 0
    };
  }

  const cacheKey = getTargetCacheKey(parsed);
  const cached = targetCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.target, apiCallsUsed: 0 };
  }

  const counter = { count: 0 };
  let branch = parsed.branch;
  let decodedResPath = parsed.decodedResPath;

  const storeCache = (result: ResolvedTarget): ResolvedTarget => {
    if (targetCache.size >= TARGET_CACHE_MAX_ENTRIES) {
      const oldestKey = targetCache.keys().next().value;
      if (oldestKey) targetCache.delete(oldestKey);
    }
    targetCache.set(cacheKey, {
      expiresAt: Date.now() + TARGET_CACHE_TTL_MS,
      target: result
    });
    return result;
  };

  const tryResolve = async (b: string, p: string): Promise<ResolvedTarget> => {
    const rootName = p.split('/').filter(Boolean).pop() || parsed.repo;

    if (parsed.urlType === 'blob') {
      const encoded = encodePathSegments(p);
      const url = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}?ref=${encodeURIComponent(b)}`;
      try {
        const data = await githubFetchJson<GitHubContentItem | GitHubContentItem[]>(
          url,
          signal,
          counter
        );
        if (!Array.isArray(data)) {
          const isPrivate = Boolean(data.download_url && data.download_url.includes('?token='));
          return {
            kind: 'file',
            owner: parsed.owner,
            repo: parsed.repo,
            branch: b,
            resPath: p,
            rootName: data.name || rootName,
            isPrivate,
            usedTreesApi: false,
            apiCallsUsed: counter.count,
            files: [
              {
                relativePath: data.name || rootName,
                fullPath: data.path || p,
                sha: data.sha,
                size: data.size || 0,
                downloadUrl: data.download_url || undefined
              }
            ]
          };
        }
      } catch (err) {
        if (err instanceof GitHubApiError && err.code === 'network' && err.status === 403) {
          if (getAccessToken()) {
            const isPrivate = await detectIsPrivateRepo(parsed.owner, parsed.repo, signal, counter);
            if (isPrivate) {
              const lastSlash = p.lastIndexOf('/');
              const parentDir = lastSlash >= 0 ? p.slice(0, lastSlash) : '';
              const fileName = lastSlash >= 0 ? p.slice(lastSlash + 1) : p;
              const parentTreeSpec = parentDir
                ? `${encodePathSegments(b)}:${encodePathSegments(parentDir)}`
                : encodePathSegments(b);
              try {
                const treeRes = await githubFetchJson<GitTreeResponse>(
                  `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${parentTreeSpec}`,
                  signal,
                  counter
                );
                const entry = treeRes.tree.find(
                  (e) => e.type === 'blob' && e.path === fileName
                );
                if (entry) {
                  return {
                    kind: 'file',
                    owner: parsed.owner,
                    repo: parsed.repo,
                    branch: b,
                    resPath: p,
                    rootName: fileName,
                    isPrivate: true,
                    usedTreesApi: true,
                    apiCallsUsed: counter.count,
                    files: [
                      {
                        relativePath: fileName,
                        fullPath: p,
                        sha: entry.sha,
                        size: entry.size || 0
                      }
                    ]
                  };
                }
              } catch {
                // fall through to raw.githubusercontent.com
              }
            }
          }
          return {
            kind: 'file',
            owner: parsed.owner,
            repo: parsed.repo,
            branch: b,
            resPath: p,
            rootName,
            isPrivate: false,
            usedTreesApi: false,
            apiCallsUsed: counter.count,
            files: [
              {
                relativePath: rootName,
                fullPath: p,
                sha: '',
                size: 0,
                downloadUrl: `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${encodePathSegments(b)}/${encodePathSegments(p)}`
              }
            ]
          };
        }
        throw err;
      }
    }

    const treeSpec = `${encodePathSegments(b)}:${encodePathSegments(p)}`;
    const treeUrl = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${treeSpec}?recursive=1`;

    try {
      const [treeRes, detectedPrivate] = await Promise.all([
        githubFetchJson<GitTreeResponse>(treeUrl, signal, counter),
        detectIsPrivateRepo(parsed.owner, parsed.repo, signal, counter)
      ]);
      if (!treeRes.truncated && Array.isArray(treeRes.tree)) {
        const files: RepoFileItem[] = treeRes.tree
          .filter((entry) => entry.type === 'blob')
          .map((entry) => ({
            relativePath: entry.path,
            fullPath: `${p}/${entry.path}`,
            sha: entry.sha,
            size: entry.size || 0
          }));

        return {
          kind: 'dir',
          owner: parsed.owner,
          repo: parsed.repo,
          branch: b,
          resPath: p,
          rootName,
          isPrivate: detectedPrivate,
          files,
          usedTreesApi: true,
          apiCallsUsed: counter.count
        };
      }

      const { files, isPrivate } = await fetchDirViaContentsRecursive(
        parsed.owner,
        parsed.repo,
        b,
        p,
        signal,
        counter
      );
      return {
        kind: 'dir',
        owner: parsed.owner,
        repo: parsed.repo,
        branch: b,
        resPath: p,
        rootName,
        isPrivate,
        files,
        usedTreesApi: false,
        apiCallsUsed: counter.count
      };
    } catch (err) {
      if (
        err instanceof GitHubApiError &&
        (err.code === 'rate_limit' || err.code === 'unauthorized' || err.code === 'aborted')
      ) {
        throw err;
      }

      const encoded = encodePathSegments(p);
      const contentUrl = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${encoded}?ref=${encodeURIComponent(b)}`;
      const data = await githubFetchJson<GitHubContentItem | GitHubContentItem[]>(
        contentUrl,
        signal,
        counter
      );
      if (Array.isArray(data)) {
        const { files, isPrivate } = await fetchDirViaContentsRecursive(
          parsed.owner,
          parsed.repo,
          b,
          p,
          signal,
          counter
        );
        return {
          kind: 'dir',
          owner: parsed.owner,
          repo: parsed.repo,
          branch: b,
          resPath: p,
          rootName,
          isPrivate,
          files,
          usedTreesApi: false,
          apiCallsUsed: counter.count
        };
      }

      const isPrivate = Boolean(data.download_url && data.download_url.includes('?token='));
      return {
        kind: 'file',
        owner: parsed.owner,
        repo: parsed.repo,
        branch: b,
        resPath: p,
        rootName: data.name || rootName,
        isPrivate,
        usedTreesApi: false,
        apiCallsUsed: counter.count,
        files: [
          {
            relativePath: data.name || rootName,
            fullPath: data.path || p,
            sha: data.sha,
            size: data.size || 0,
            downloadUrl: data.download_url || undefined
          }
        ]
      };
    }
  };

  try {
    return storeCache(await tryResolve(branch, decodedResPath));
  } catch (err) {
    if (err instanceof GitHubApiError && err.code === 'not_found' && parsed.rawAfterType.length > 2) {
      const resolvedBranch = await resolveBranchWithSlashes(parsed, signal, counter);
      if (resolvedBranch && resolvedBranch.branch !== branch) {
        branch = resolvedBranch.branch;
        decodedResPath = resolvedBranch.decodedResPath;
        if (!decodedResPath) {
          return {
            kind: 'repo',
            owner: parsed.owner,
            repo: parsed.repo,
            branch,
            resPath: '',
            rootName: parsed.repo,
            isPrivate: false,
            files: [],
            usedTreesApi: false,
            apiCallsUsed: counter.count
          };
        }
        return storeCache(await tryResolve(branch, decodedResPath));
      }
    }
    throw err;
  }
}
