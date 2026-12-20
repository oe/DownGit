const BINARY_EXT_RE =
  /\.(png|jpe?g|gif|webp|avif|ico|mp4|webm|mov|mp3|wav|ogg|flac|woff2?|ttf|eot|otf|zip|gz|tgz|tar|bz2|xz|7z|rar|pdf|exe|dll|so|dylib|wasm|pyc|class|jar|dmg|pkg|apk|ipa|psd|ai|sketch|fig|sqlite|db|bin|lockb|parquet)$/i;

const LOCKFILE_NAME_RE =
  /^(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb|Cargo\.lock|poetry\.lock|composer\.lock|Gemfile\.lock|go\.sum|Podfile\.lock|flake\.lock)$/i;

const GENERATED_EXT_RE = /\.(min\.js|min\.css|map)$/i;

const FENCE_LANG_MAP: Record<string, string> = {
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  py: 'python',
  go: 'go',
  rs: 'rust',
  java: 'java',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  rb: 'ruby',
  php: 'php',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  cs: 'csharp',
  css: 'css',
  scss: 'scss',
  less: 'less',
  html: 'html',
  htm: 'html',
  vue: 'vue',
  svelte: 'svelte',
  astro: 'astro',
  json: 'json',
  jsonc: 'jsonc',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  xml: 'xml',
  sql: 'sql',
  sh: 'bash',
  bash: 'bash',
  zsh: 'zsh',
  ps1: 'powershell',
  md: 'markdown',
  mdx: 'mdx',
  dockerfile: 'dockerfile',
  graphql: 'graphql',
  gql: 'graphql',
  prisma: 'prisma',
  proto: 'protobuf'
};

export function isLikelyBinaryPath(path: string): boolean {
  return BINARY_EXT_RE.test(path);
}

export function isLockOrGeneratedFile(path: string): boolean {
  const base = path.split('/').pop() || path;
  return LOCKFILE_NAME_RE.test(base) || GENERATED_EXT_RE.test(base);
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  let cjkCount = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (
      (code >= 0x3000 && code <= 0x9fff) ||
      (code >= 0xac00 && code <= 0xd7af)
    ) {
      cjkCount += 1;
    }
  }
  const otherCount = text.length - cjkCount;
  return Math.ceil(cjkCount * 1.5 + otherCount * 0.25);
}

interface TreeDirNode {
  children: Map<string, TreeDirNode | null>;
}

export function buildAsciiTree(paths: string[]): string {
  if (paths.length === 0) return '';
  const root: TreeDirNode = { children: new Map() };

  for (const p of paths) {
    const parts = p.split('/').filter(Boolean);
    let curr = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      if (isLast) {
        if (!curr.children.has(part)) {
          curr.children.set(part, null);
        }
      } else {
        let next = curr.children.get(part);
        if (!next) {
          next = { children: new Map() };
          curr.children.set(part, next);
        }
        curr = next;
      }
    }
  }

  const lines: string[] = [];
  const render = (node: TreeDirNode, prefix: string) => {
    const entries = [...node.children.entries()].sort(([nameA, nodeA], [nameB, nodeB]) => {
      const dirA = nodeA !== null;
      const dirB = nodeB !== null;
      if (dirA !== dirB) return dirA ? -1 : 1;
      return nameA.localeCompare(nameB);
    });
    entries.forEach(([name, child], idx) => {
      const isLast = idx === entries.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      lines.push(`${prefix}${connector}${name}${child ? '/' : ''}`);
      if (child) {
        render(child, prefix + (isLast ? '    ' : '│   '));
      }
    });
  };

  render(root, '');
  return lines.join('\n');
}

export function inferFenceLang(path: string): string {
  const base = (path.split('/').pop() || path).toLowerCase();
  if (base === 'dockerfile') return 'dockerfile';
  const dot = base.lastIndexOf('.');
  if (dot < 0) return '';
  const ext = base.slice(dot + 1);
  return FENCE_LANG_MAP[ext] || '';
}

export function formatLlmPackMarkdown(
  meta: { owner: string; repo: string; branch: string; resPath: string },
  files: Array<{ relativePath: string; content: string }>,
  includeTree = true
): string {
  const targetLabel = meta.resPath
    ? `${meta.owner}/${meta.repo}/${meta.resPath}`
    : `${meta.owner}/${meta.repo}`;

  const parts: string[] = [
    `# ${targetLabel}`,
    '',
    `- Repository: https://github.com/${meta.owner}/${meta.repo}`,
    `- Branch: ${meta.branch || 'HEAD'}`,
    `- Path: ${meta.resPath || '/'}`,
    `- Files: ${files.length}`,
    ''
  ];

  if (includeTree && files.length > 0) {
    const tree = buildAsciiTree(files.map((f) => f.relativePath));
    if (tree) {
      parts.push('## Directory Structure', '', '```text', tree, '```', '');
    }
  }

  parts.push('## Files', '');

  for (const file of files) {
    const lang = inferFenceLang(file.relativePath);
    const fence = file.content.includes('```') ? '````' : '```';
    parts.push(`### ${file.relativePath}`, '', `${fence}${lang}`);
    parts.push(file.content.replace(/\n+$/, ''));
    parts.push(fence, '');
  }

  return parts.join('\n');
}
