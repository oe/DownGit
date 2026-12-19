export type GitHubTargetKind = 'repo' | 'dir' | 'file';

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  /** Unix timestamp in milliseconds */
  resetAt: number;
}

export interface ParsedGitHubUrl {
  rawUrl: string;
  owner: string;
  repo: string;
  urlType: '' | 'tree' | 'blob';
  branch: string;
  resPath: string;
  decodedResPath: string;
  rootName: string;
  rawAfterType: string[];
}

export interface RepoFileItem {
  /** Path relative to the selected target directory (or filename for single file) */
  relativePath: string;
  /** Full path from repo root */
  fullPath: string;
  sha: string;
  size: number;
  downloadUrl?: string;
}

export interface ResolvedTarget {
  kind: GitHubTargetKind;
  owner: string;
  repo: string;
  branch: string;
  resPath: string;
  rootName: string;
  isPrivate: boolean;
  files: RepoFileItem[];
  usedTreesApi: boolean;
  apiCallsUsed: number;
}

export interface DownloadOptions {
  fileName: string;
  rootDirectoryMode: 'default' | 'none' | 'custom';
  customRootDirectory: string;
}

export interface DownloadProgress {
  phase: 'idle' | 'resolving' | 'downloading' | 'zipping' | 'done';
  completedFiles: number;
  totalFiles: number;
  failedFiles: number;
  downloadedBytes: number;
  totalBytes: number;
}

export interface AuthInfo {
  access_token: string;
  token_type?: string;
  scope?: string;
}

export interface AuthStatus {
  status: 'loading' | 'info' | 'success' | 'danger';
  message: string;
  isAuthed: boolean;
  isExpired?: boolean;
  login?: string;
  hasPrivateScope?: boolean;
  rateLimit?: RateLimitInfo;
}

export interface HistoryItem {
  url: string;
  label: string;
  kind: GitHubTargetKind;
  timestamp: number;
}

export interface PromoItem {
  slug: string;
  name: string;
  tag: string;
  headline: string;
  desc: string;
  baseUrl: string;
  zhOnly?: boolean;
}
