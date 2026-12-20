import type { DownloadOptions, ParsedGitHubUrl } from './types';

export function safeDecode(str: string): string {
  if (!str) return '';
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

export function encodePathSegments(path: string): string {
  if (!path) return '';
  return path
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(safeDecode(seg)))
    .join('/');
}

export function isValidGitHubUrl(raw: string): boolean {
  try {
    return parseGitHubUrl(raw) !== null;
  } catch {
    return false;
  }
}

export function parseGitHubUrl(raw: string): ParsedGitHubUrl | null {
  const clean = (raw || '').trim();
  if (!clean) return null;

  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    return null;
  }

  const pathname = parsed.pathname.replace(/\/+$/, '');
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, '');
  const rawType = parts[2] || '';
  const urlType: '' | 'tree' | 'blob' =
    rawType === 'tree' || rawType === 'blob' ? rawType : '';

  const rawAfterType = urlType ? parts.slice(3) : [];
  const branch = rawAfterType[0] ? safeDecode(rawAfterType[0]) : '';
  const resPath = rawAfterType.length > 1 ? rawAfterType.slice(1).join('/') : '';
  const decodedResPath = resPath
    ? resPath
        .split('/')
        .map((s) => safeDecode(s))
        .join('/')
    : '';
  const rootName = safeDecode(
    rawAfterType.length > 1 ? rawAfterType[rawAfterType.length - 1] : repo
  );

  return {
    rawUrl: clean,
    owner,
    repo,
    urlType,
    branch,
    resPath,
    decodedResPath,
    rootName,
    rawAfterType
  };
}

export interface LegacyRouteParams {
  url: string;
  fileName: string;
  rootDirectory: string;
}

/**
 * 100% backward-compatible parser for legacy DownGit links:
 * https://downgit.evecalm.com/#/home?url=...&fileName=...&rootDirectory=...
 * Also supports standard query string ?url=...
 */
export function parseLegacyRouteParams(hash: string, search: string): LegacyRouteParams {
  let queryStr = '';
  if (hash && hash.includes('?')) {
    queryStr = hash.slice(hash.indexOf('?') + 1);
  } else if (search && search.length > 1) {
    queryStr = search.slice(1);
  }
  const params = new URLSearchParams(queryStr);
  return {
    url: (params.get('url') || '').trim(),
    fileName: (params.get('fileName') || '').trim(),
    rootDirectory: (params.get('rootDirectory') || '').trim()
  };
}

export function buildShareableLink(url: string, options: DownloadOptions): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://downgit.evecalm.com';

  const params: string[] = [`url=${encodeURIComponent(url.trim())}`];
  if (options.fileName.trim()) {
    params.push(`fileName=${encodeURIComponent(options.fileName.trim())}`);
  }
  if (options.rootDirectoryMode === 'none') {
    params.push('rootDirectory=false');
  } else if (options.rootDirectoryMode === 'custom' && options.customRootDirectory.trim()) {
    params.push(`rootDirectory=${encodeURIComponent(options.customRootDirectory.trim())}`);
  }
  return `${origin}/#/home?${params.join('&')}`;
}

export function getRepoArchiveUrl(owner: string, repo: string, branch?: string): string {
  const ref = branch ? encodePathSegments(branch) : 'HEAD';
  return `https://github.com/${owner}/${repo}/archive/${ref}.zip`;
}

export interface CdnMirrorItem {
  id:
    | 'jsdelivr'
    | 'jsdelivr-fastly'
    | 'jsdelivr-gcore'
    | 'jsdmirror'
    | 'jsd-onmicrosoft'
    | 'raw';
  label: string;
  region: 'global' | 'cn';
  url: string;
}

export interface GitHubLinkOutputs {
  owner: string;
  repo: string;
  branch: string;
  urlType: '' | 'tree' | 'blob';
  decodedResPath: string;
  downgitUrl: string;
  rawUrl?: string;
  jsdelivrUrl?: string;
  cdnMirrors?: CdnMirrorItem[];
  archiveUrl: string;
  curlCmd?: string;
  gitCloneCmd: string;
  sparseCheckoutCmd?: string;
  degitCmd?: string;
}

export function buildGitHubLinkOutputs(
  rawUrl: string,
  origin = 'https://downgit.evecalm.com',
  homePath = '/'
): GitHubLinkOutputs | null {
  const parsed = parseGitHubUrl(rawUrl);
  if (!parsed) return null;

  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanHome = homePath.startsWith('/') ? homePath : `/${homePath}`;
  const downgitUrl = `${cleanOrigin}${cleanHome}#/home?url=${encodeURIComponent(parsed.rawUrl)}`;
  const archiveUrl = getRepoArchiveUrl(parsed.owner, parsed.repo, parsed.branch || undefined);
  const gitCloneCmd = `git clone --depth 1 https://github.com/${parsed.owner}/${parsed.repo}.git`;

  const outputs: GitHubLinkOutputs = {
    owner: parsed.owner,
    repo: parsed.repo,
    branch: parsed.branch,
    urlType: parsed.urlType,
    decodedResPath: parsed.decodedResPath,
    downgitUrl,
    archiveUrl,
    gitCloneCmd
  };

  if (parsed.branch && parsed.decodedResPath) {
    const encodedBranch = encodePathSegments(parsed.branch);
    const encodedPath = encodePathSegments(parsed.decodedResPath);
    const rawDirectUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${encodedBranch}/${encodedPath}`;
    const jsdelivrDirectUrl = `https://cdn.jsdelivr.net/gh/${parsed.owner}/${parsed.repo}@${encodedBranch}/${encodedPath}`;
    outputs.rawUrl = rawDirectUrl;
    outputs.jsdelivrUrl = jsdelivrDirectUrl;
    outputs.cdnMirrors = [
      {
        id: 'jsdelivr',
        label: 'jsDelivr (Global)',
        region: 'global',
        url: jsdelivrDirectUrl
      },
      {
        id: 'jsdelivr-fastly',
        label: 'jsDelivr Fastly',
        region: 'cn',
        url: `https://fastly.jsdelivr.net/gh/${parsed.owner}/${parsed.repo}@${encodedBranch}/${encodedPath}`
      },
      {
        id: 'jsdelivr-gcore',
        label: 'jsDelivr Gcore',
        region: 'cn',
        url: `https://gcore.jsdelivr.net/gh/${parsed.owner}/${parsed.repo}@${encodedBranch}/${encodedPath}`
      },
      {
        id: 'jsdmirror',
        label: 'JSDMirror',
        region: 'cn',
        url: `https://cdn.jsdmirror.com/gh/${parsed.owner}/${parsed.repo}@${encodedBranch}/${encodedPath}`
      },
      {
        id: 'jsd-onmicrosoft',
        label: 'JSD OnMicrosoft',
        region: 'cn',
        url: `https://jsd.onmicrosoft.cn/gh/${parsed.owner}/${parsed.repo}@${encodedBranch}/${encodedPath}`
      },
      {
        id: 'raw',
        label: 'GitHub Raw',
        region: 'global',
        url: rawDirectUrl
      }
    ];
    if (parsed.urlType === 'blob') {
      outputs.curlCmd = `curl -fsSLO "${rawDirectUrl}"`;
    }
    outputs.sparseCheckoutCmd = `git clone --depth 1 --filter=blob:none --sparse --branch ${parsed.branch} https://github.com/${parsed.owner}/${parsed.repo}.git && cd ${parsed.repo} && git sparse-checkout set "${parsed.decodedResPath}"`;
    outputs.degitCmd = `npx degit ${parsed.owner}/${parsed.repo}/${parsed.decodedResPath}#${parsed.branch}`;
  }

  return outputs;
}
