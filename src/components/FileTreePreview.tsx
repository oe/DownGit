import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Download,
  FileCode2,
  Folder,
  FolderOpen,
  Search,
  Square
} from 'lucide-react';
import type { ClientAppCopy } from '../i18n/types';
import type { RateLimitInfo, RepoFileItem, ResolvedTarget } from '../lib/types';
import { formatBytes } from '../lib/zipper';

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  file?: RepoFileItem;
  children: TreeNode[];
  totalSize: number;
  filePaths: string[];
}

interface BuildNode extends TreeNode {
  childMap?: Map<string, BuildNode>;
}

function buildTree(files: RepoFileItem[]): TreeNode[] {
  const root: BuildNode = {
    name: '',
    path: '',
    isDir: true,
    children: [],
    childMap: new Map(),
    totalSize: 0,
    filePaths: []
  };

  for (const file of files) {
    const parts = file.relativePath.split('/').filter(Boolean);
    let current = root;
    let accPath = '';

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      accPath = accPath ? `${accPath}/${part}` : part;
      const isLast = i === parts.length - 1;
      const key = `${isLast ? 'f' : 'd'}:${part}`;

      let child = current.childMap!.get(key);
      if (!child) {
        child = {
          name: part,
          path: accPath,
          isDir: !isLast,
          file: isLast ? file : undefined,
          children: [],
          childMap: isLast ? undefined : new Map(),
          totalSize: 0,
          filePaths: []
        };
        current.childMap!.set(key, child);
        current.children.push(child);
      }
      current = child;
    }
  }

  const finalize = (node: TreeNode): { size: number; paths: string[] } => {
    if (!node.isDir && node.file) {
      node.totalSize = node.file.size || 0;
      node.filePaths = [node.file.relativePath];
      return { size: node.totalSize, paths: node.filePaths };
    }
    node.children.sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    let size = 0;
    const paths: string[] = [];
    for (const c of node.children) {
      const res = finalize(c);
      size += res.size;
      paths.push(...res.paths);
    }
    node.totalSize = size;
    node.filePaths = paths;
    return { size, paths };
  };

  finalize(root);
  return root.children;
}

function collectDirPaths(nodes: TreeNode[]): Set<string> {
  const dirs = new Set<string>();
  const walk = (list: TreeNode[]) => {
    for (const n of list) {
      if (n.isDir) {
        dirs.add(n.path);
        walk(n.children);
      }
    }
  };
  walk(nodes);
  return dirs;
}

interface FileTreePreviewProps {
  copy: ClientAppCopy['fileTree'];
  apiCallWord: string;
  apiCallsWord: string;
  target: ResolvedTarget;
  rateLimit: RateLimitInfo | null;
  selectedPaths: Set<string>;
  onChangeSelected: (next: Set<string>) => void;
  onDownloadSelected: () => void;
  isBusy: boolean;
}

export function FileTreePreview({
  copy: t,
  apiCallWord,
  apiCallsWord,
  target,
  rateLimit,
  selectedPaths,
  onChangeSelected,
  onDownloadSelected,
  isBusy
}: FileTreePreviewProps) {
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const fullTree = useMemo(() => buildTree(target.files), [target.files]);
  const [collapsed, setCollapsed] = useState<Set<string>>(() =>
    target.files.length > 200 ? collectDirPaths(fullTree) : new Set()
  );

  useEffect(() => {
    setCollapsed(target.files.length > 200 ? collectDirPaths(fullTree) : new Set());
  }, [fullTree, target.files.length]);

  const filteredFiles = useMemo(() => {
    const q = deferredFilter.trim().toLowerCase();
    if (!q) return target.files;
    return target.files.filter((f) => f.relativePath.toLowerCase().includes(q));
  }, [target.files, deferredFilter]);

  const tree = useMemo(() => buildTree(filteredFiles), [filteredFiles]);

  const selectedCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    const compute = (node: TreeNode): number => {
      const key = `${node.isDir ? 'd' : 'f'}:${node.path}`;
      if (!node.isDir) {
        const c = node.file && selectedPaths.has(node.file.relativePath) ? 1 : 0;
        counts.set(key, c);
        return c;
      }
      let sum = 0;
      for (const child of node.children) {
        sum += compute(child);
      }
      counts.set(key, sum);
      return sum;
    };
    for (const rootNode of tree) {
      compute(rootNode);
    }
    return counts;
  }, [tree, selectedPaths]);

  const selectedStats = useMemo(() => {
    let count = 0;
    let bytes = 0;
    for (const f of target.files) {
      if (selectedPaths.has(f.relativePath)) {
        count += 1;
        bytes += f.size || 0;
      }
    }
    return { count, bytes };
  }, [target.files, selectedPaths]);

  const toggleCollapse = (dirPath: string) => {
    const next = new Set(collapsed);
    if (next.has(dirPath)) next.delete(dirPath);
    else next.add(dirPath);
    setCollapsed(next);
  };

  const togglePaths = (paths: string[], checked: boolean) => {
    const next = new Set(selectedPaths);
    for (const p of paths) {
      if (checked) next.add(p);
      else next.delete(p);
    }
    onChangeSelected(next);
  };

  const selectAllFiltered = () => {
    togglePaths(
      filteredFiles.map((f) => f.relativePath),
      true
    );
  };

  const deselectAllFiltered = () => {
    togglePaths(
      filteredFiles.map((f) => f.relativePath),
      false
    );
  };

  const renderNode = (node: TreeNode, depth: number) => {
    const nodeKey = `${node.isDir ? 'd' : 'f'}:${node.path}`;
    const selectedCount = selectedCountMap.get(nodeKey) || 0;
    const allSelected = selectedCount === node.filePaths.length && node.filePaths.length > 0;
    const someSelected = selectedCount > 0 && !allSelected;
    const isCollapsed = collapsed.has(node.path) && !deferredFilter.trim();

    return (
      <div key={nodeKey}>
        <div
          className="group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800/70"
          style={{ paddingLeft: `${depth * 18 + 8}px` }}
        >
          {node.isDir ? (
            <button
              type="button"
              onClick={() => toggleCollapse(node.path)}
              className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              aria-label={isCollapsed ? 'Expand folder' : 'Collapse folder'}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span className="inline-block w-4" />
          )}

          <button
            type="button"
            onClick={() => togglePaths(node.filePaths, !allSelected)}
            className="flex shrink-0 items-center text-neutral-800 dark:text-neutral-200"
            aria-label={`Toggle ${node.name}`}
          >
            {allSelected ? (
              <CheckSquare className="h-4 w-4" />
            ) : someSelected ? (
              <CheckSquare className="h-4 w-4 opacity-45" />
            ) : (
              <Square className="h-4 w-4 text-neutral-300 dark:text-neutral-600" />
            )}
          </button>

          {node.isDir ? (
            isCollapsed ? (
              <Folder className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
            ) : (
              <FolderOpen className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
            )
          ) : (
            <FileCode2 className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
          )}

          <button
            type="button"
            onClick={() =>
              node.isDir
                ? toggleCollapse(node.path)
                : togglePaths(node.filePaths, !allSelected)
            }
            className="min-w-0 flex-1 truncate text-left font-mono text-xs text-neutral-800 dark:text-neutral-200"
            title={node.path}
          >
            {node.name}
          </button>

          <span className="shrink-0 font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
            {node.isDir
              ? `${node.filePaths.length} ${t.filesLabel} · ${formatBytes(node.totalSize)}`
              : formatBytes(node.totalSize)}
          </span>
        </div>

        {node.isDir && !isCollapsed && (
          <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141414]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/80 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            <span>
              {target.owner}/{target.repo}
            </span>
            <span className="rounded bg-neutral-200/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              {target.branch}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            {selectedStats.count} {t.ofWord} {target.files.length} {t.filesSelected} ({formatBytes(selectedStats.bytes)})
            {target.apiCallsUsed > 0 && (
              <span className="ml-1.5 font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                &middot; {target.apiCallsUsed}{' '}
                {target.apiCallsUsed === 1 ? apiCallWord : apiCallsWord}
              </span>
            )}
            {rateLimit && (
              <span className="ml-1.5 font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                &middot; {rateLimit.remaining.toLocaleString()}/{rateLimit.limit.toLocaleString()} {t.left}
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          disabled={isBusy || selectedStats.count === 0}
          onClick={onDownloadSelected}
          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
        >
          <Download className="h-3.5 w-3.5" />
          {t.downloadSelected} ({selectedStats.count})
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-100 px-4 py-2.5 dark:border-neutral-800/80">
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t.filterPlaceholder}
            className="w-full rounded-lg border border-neutral-300 bg-white py-1.5 pl-8 pr-3 text-xs text-neutral-800 outline-none transition placeholder:text-neutral-500/80 hover:border-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-600 dark:bg-[#1b1b1b] dark:text-neutral-100 dark:placeholder:text-neutral-400 dark:hover:border-neutral-500 dark:focus:border-neutral-300 dark:focus:ring-2 dark:focus:ring-white/15"
          />
        </div>
        <button
          type="button"
          onClick={selectAllFiltered}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          {t.selectAll}
        </button>
        <button
          type="button"
          onClick={deselectAllFiltered}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          {t.clear}
        </button>
      </div>

      <div className="max-h-[460px] overflow-y-auto p-2">
        {tree.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400">
            {t.noMatchPrefix} &ldquo;{filter}&rdquo;.
          </div>
        ) : (
          tree.map((node) => renderNode(node, 0))
        )}
      </div>
    </div>
  );
}
