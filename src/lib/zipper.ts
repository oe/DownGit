import type { Zippable } from 'fflate';
import { getAccessToken } from './auth';
import { encodePathSegments, GitHubApiError } from './github';
import type { DownloadOptions, DownloadProgress, RepoFileItem, ResolvedTarget } from './types';

const CONCURRENCY = 6;
const ALREADY_COMPRESSED_EXT =
  /\.(png|jpe?g|gif|webp|avif|ico|mp4|webm|mov|mp3|ogg|flac|woff2?|zip|gz|tgz|bz2|xz|7z|rar|br|zst|pdf|dmg|pkg|apk|ipa|jar|wasm|parquet)$/i;

export interface ZipOutcome {
  succeeded: number;
  failed: number;
  failedFiles: RepoFileItem[];
  totalBytes: number;
  durationMs: number;
  zipFileName: string;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, i);
  return `${val >= 10 || i === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[i]}`;
}

async function fetchBlobViaApi(
  owner: string,
  repo: string,
  sha: string,
  signal?: AbortSignal
): Promise<Uint8Array> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.raw'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/blobs/${sha}`,
    { headers, signal }
  );
  if (!res.ok) {
    throw new Error(`Blob API failed (${res.status})`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

export async function fetchFileBytes(
  target: ResolvedTarget,
  file: RepoFileItem,
  signal?: AbortSignal
): Promise<Uint8Array> {
  // Private repos must use Git Blobs API or signed downloadUrl (raw.githubusercontent.com blocks CORS Authorization)
  if (target.isPrivate) {
    if (file.downloadUrl && file.downloadUrl.includes('?token=')) {
      const res = await fetch(file.downloadUrl, { signal });
      if (res.ok) return new Uint8Array(await res.arrayBuffer());
    }
    if (file.sha) {
      return await fetchBlobViaApi(target.owner, target.repo, file.sha, signal);
    }
  }

  // Public repos: prefer raw.githubusercontent.com (zero API quota usage)
  const rawUrl =
    file.downloadUrl ||
    `https://raw.githubusercontent.com/${target.owner}/${target.repo}/${encodePathSegments(
      target.branch
    )}/${encodePathSegments(file.fullPath)}`;

  try {
    const res = await fetch(rawUrl, { signal });
    if (res.ok) {
      return new Uint8Array(await res.arrayBuffer());
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
  }

  // Fallback to Git Blobs API if raw failed and we have sha
  if (file.sha) {
    return await fetchBlobViaApi(target.owner, target.repo, file.sha, signal);
  }

  throw new Error(`Failed to fetch ${file.relativePath}`);
}

function triggerBrowserDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 10_000);
}

export async function downloadAndZipFiles(
  target: ResolvedTarget,
  filesToDownload: RepoFileItem[],
  options: DownloadOptions,
  onProgress: (p: DownloadProgress) => void,
  signal?: AbortSignal
): Promise<ZipOutcome> {
  const startTime = Date.now();
  const totalFiles = filesToDownload.length;
  const totalBytes = filesToDownload.reduce((sum, f) => sum + (f.size || 0), 0);

  let completedFiles = 0;
  let failedFilesCount = 0;
  let downloadedBytes = 0;
  const failedFiles: RepoFileItem[] = [];
  const zipEntries: Zippable = {};

  const rootPrefix =
    options.rootDirectoryMode === 'none'
      ? ''
      : options.rootDirectoryMode === 'custom' && options.customRootDirectory.trim()
      ? `${options.customRootDirectory.trim().replace(/^\/+|\/+$/g, '')}/`
      : target.kind === 'file'
      ? ''
      : `${target.rootName}/`;

  let lastProgressEmit = 0;
  const emitProgress = (phase: DownloadProgress['phase'], force = false) => {
    const now = Date.now();
    if (!force && phase === 'downloading' && now - lastProgressEmit < 70) {
      return;
    }
    lastProgressEmit = now;
    onProgress({
      phase,
      completedFiles,
      totalFiles,
      failedFiles: failedFilesCount,
      downloadedBytes,
      totalBytes
    });
  };

  emitProgress('downloading', true);

  let cursor = 0;
  const worker = async () => {
    while (cursor < filesToDownload.length) {
      if (signal?.aborted) {
        throw new GitHubApiError('aborted', 'Download cancelled.');
      }
      const idx = cursor++;
      const file = filesToDownload[idx];

      try {
        const bytes = await fetchFileBytes(target, file, signal);
        const entryPath = rootPrefix + file.relativePath;
        const level = ALREADY_COMPRESSED_EXT.test(file.relativePath) ? 0 : 6;
        zipEntries[entryPath] = [bytes, { level }];
        completedFiles += 1;
        downloadedBytes += bytes.byteLength;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || signal?.aborted) {
          throw new GitHubApiError('aborted', 'Download cancelled.');
        }
        failedFilesCount += 1;
        failedFiles.push(file);
        console.warn('Failed to download file:', file.fullPath, err);
      }
      emitProgress('downloading', completedFiles + failedFilesCount === totalFiles);
    }
  };

  const workerCount = Math.min(CONCURRENCY, Math.max(1, filesToDownload.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (signal?.aborted) {
    throw new GitHubApiError('aborted', 'Download cancelled.');
  }

  if (completedFiles === 0) {
    throw new GitHubApiError('network', 'All file downloads failed. Please retry or check your connection.');
  }

  emitProgress('zipping');

  const { zip } = await import('fflate');
  const zippedBytes = await new Promise<Uint8Array>((resolve, reject) => {
    zip(zipEntries, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });

  const baseName = (options.fileName.trim() || target.rootName || target.repo).replace(/\.zip$/i, '');
  const zipFileName = `${baseName}.zip`;
  const blob = new Blob([zippedBytes as BlobPart], { type: 'application/zip' });
  triggerBrowserDownload(blob, zipFileName);

  emitProgress('done');

  return {
    succeeded: completedFiles,
    failed: failedFilesCount,
    failedFiles,
    totalBytes: downloadedBytes,
    durationMs: Date.now() - startTime,
    zipFileName
  };
}
