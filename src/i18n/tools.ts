import type { Locale } from './config';

export interface ToolsHubCardCopy {
  title: string;
  badge: string;
  desc: string;
  pathSuffix: '/tools/links/' | '/tools/llm-pack/' | '/tools/releases/';
}

export interface ToolsHubCopy {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  openTool: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  cards: [ToolsHubCardCopy, ToolsHubCardCopy, ToolsHubCardCopy];
}

export interface LlmPackCopy {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  h1: string;
  subtitle: string;
  inputLabel: string;
  placeholder: string;
  sampleFolder: string;
  sampleDocs: string;
  clearInput: string;
  packButton: string;
  packing: string;
  cancel: string;
  skipLockfiles: string;
  includeTree: string;
  maxFileSizeLabel: string;
  invalidUrl: string;
  repoRootWarning: string;
  emptyAfterFilter: string;
  filesIncluded: string;
  filesSkipped: string;
  estimatedTokens: string;
  totalSize: string;
  copyAll: string;
  copied: string;
  downloadMd: string;
  previewHeading: string;
  showFull: string;
  truncatedNote: string;
  authHint: string;
  goToAuth: string;
  phaseResolving: string;
  phaseFetching: string;
}

export interface ReleaseStatsCopy {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  h1: string;
  subtitle: string;
  inputLabel: string;
  examplesLabel: string;
  placeholder: string;
  clearInput: string;
  fetchButton: string;
  fetching: string;
  invalidRepo: string;
  noReleases: string;
  totalDownloads: string;
  totalBandwidth: string;
  avgVelocity: string;
  perDayUnit: string;
  latestRelease: string;
  releasesCount: string;
  assetsCount: string;
  filterPlaceholder: string;
  latestBadge: string;
  prereleaseBadge: string;
  downloadsLabel: string;
  copyUrl: string;
  copyLatestUrl: string;
  copied: string;
  downloadAsset: string;
  viewOnGitHub: string;
  authHint: string;
  goToAuth: string;
  noMatchingAssets: string;
  chartTitle: string;
  chartBar: string;
  chartTrend: string;
  chartPlatforms: string;
  chartFormats: string;
  metricTotal: string;
  metricVelocity: string;
  exportCsv: string;
  hidePrereleases: string;
  shareAnalysis: string;
  distributionTitle: string;
  chartArch: string;
  tableAsset: string;
  tableType: string;
  tableSize: string;
  tableDownloads: string;
  tableActions: string;
  clickBarHint: string;
  formatLabels: {
    Installer: string;
    Archive: string;
    LinuxPkg: string;
    MobilePkg: string;
    Other: string;
  };
  insights: {
    heading: string;
    dipAnomaly: string;
    quickHotfix: string;
    trendUp: string;
    trendDown: string;
    trendSteady: string;
    peakRelease: string;
    dominantPlatform: string;
    archSplit: string;
    sizeUp: string;
    sizeDown: string;
    cadence: string;
  };
}

export interface ToolsCopyBundle {
  hub: ToolsHubCopy;
  llmPack: LlmPackCopy;
  releases: ReleaseStatsCopy;
}

const TOOLS_COPY: Record<Locale, ToolsCopyBundle> = {
  en: {
    hub: {
      seoTitle: 'GitHub Tools — Link Converter, LLM Context Packer & Release Stats | DownGit',
      seoDescription:
        'Browser-native GitHub utilities by DownGit: convert GitHub links to jsDelivr CDN/SRI, pack any folder into an LLM-ready Markdown prompt, and inspect Release asset download counts.',
      seoKeywords:
        'GitHub tools, GitHub to LLM prompt, GitHub release download count, GitHub to jsDelivr CDN, DownGit tools',
      eyebrow: 'GitHub Utilities',
      h1: 'GitHub Tools',
      subtitle:
        'Focused, browser-native utilities built on DownGit’s Git Trees engine and local-first OAuth—no server uploads, works with public and private repos.',
      openTool: 'Open tool →',
      ctaTitle: 'Looking to download a GitHub folder as ZIP?',
      ctaDesc: 'Use DownGit’s main downloader to preview the file tree and package any subdirectory locally.',
      ctaButton: 'Open DownGit Downloader',
      cards: [
        {
          title: 'GitHub Link Tools',
          badge: 'Zero API',
          desc: 'Convert any GitHub URL into Raw, jsDelivr CDN (with live reachability & SHA-384 SRI), Archive ZIP, sparse-checkout, and degit commands.',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'LLM Context Packer',
          badge: 'AI Prompt',
          desc: 'Pack any GitHub folder into a clean Markdown file with directory tree and token estimate for ChatGPT, Claude, or Cursor—supports private repos.',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: 'Release Download Stats',
          badge: 'Analytics',
          desc: 'Inspect exact download counts for every GitHub Release asset, compare versions, and copy stable latest/download links.',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'GitHub Folder to LLM Context Packer — Repo to Markdown Prompt | DownGit',
      seoDescription:
        'Pack any public or private GitHub folder into a single LLM-ready Markdown prompt with ASCII tree and token count directly in your browser.',
      seoKeywords:
        'GitHub folder to LLM, GitHub repo to prompt, GitHub to markdown, gitingest alternative, private GitHub to LLM',
      h1: 'GitHub Folder to LLM Context Packer',
      subtitle:
        'Fetch any GitHub directory directly in your browser, filter out binaries and lockfiles, and export a clean Markdown context with token estimate.',
      inputLabel: 'GitHub folder or file URL (/tree/... or /blob/...)',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: 'Sample folder (Next.js)',
      sampleDocs: 'Sample lib (DownGit)',
      clearInput: 'Clear URL',
      packButton: 'Pack for LLM',
      packing: 'Packing...',
      cancel: 'Cancel',
      skipLockfiles: 'Skip lockfiles & minified files',
      includeTree: 'Include ASCII directory tree',
      maxFileSizeLabel: 'Max file size',
      invalidUrl: 'Please enter a valid github.com folder (/tree/...) or file (/blob/...) URL.',
      repoRootWarning:
        'Please specify a subfolder (/tree/branch/path) or file URL to avoid downloading an entire repository into browser memory.',
      emptyAfterFilter: 'No text source files remained after filtering binaries, lockfiles, and size limits.',
      filesIncluded: 'Files packed',
      filesSkipped: 'Skipped',
      estimatedTokens: 'Est. tokens',
      totalSize: 'Output size',
      copyAll: 'Copy All',
      copied: 'Copied',
      downloadMd: 'Download .md',
      previewHeading: 'Context Preview',
      showFull: 'Show full preview',
      truncatedNote: 'Showing first 12,000 characters for smooth scrolling.',
      authHint: 'Tip: Connect GitHub Auth in the top bar for private repos and 5,000 req/hr.',
      goToAuth: 'Connect GitHub Auth →',
      phaseResolving: 'Resolving file tree from GitHub...',
      phaseFetching: 'Fetching source files'
    },
    releases: {
      seoTitle: 'GitHub Release Download Stats & Asset Links | DownGit',
      seoDescription:
        'Check exact download counts for every GitHub Release asset, view version totals, filter binaries, and copy latest release direct links.',
      seoKeywords:
        'GitHub release download count, GitHub release stats, GitHub asset downloads, latest release direct link',
      h1: 'GitHub Release Download Stats',
      subtitle:
        'Inspect exact asset download counts hidden on GitHub’s web UI, filter installers by platform, and copy stable latest download links.',
      inputLabel: 'GitHub repository (owner/repo or URL)',
      examplesLabel: 'Examples:',
      placeholder: 'cli/cli or https://github.com/cli/cli',
      clearInput: 'Clear',
      fetchButton: 'Fetch Stats',
      fetching: 'Fetching...',
      invalidRepo: 'Enter a valid repository like owner/repo or https://github.com/owner/repo.',
      noReleases: 'No published releases found for this repository.',
      totalDownloads: 'Total Downloads',
      totalBandwidth: 'Est. Bandwidth',
      avgVelocity: 'Avg Velocity',
      perDayUnit: '/day',
      latestRelease: 'Latest Release',
      releasesCount: 'Releases Loaded',
      assetsCount: 'Assets',
      filterPlaceholder: 'Filter assets by filename (e.g. macOS, arm64, .zip)...',
      latestBadge: 'Latest',
      prereleaseBadge: 'Pre-release',
      downloadsLabel: 'downloads',
      copyUrl: 'Copy URL',
      copyLatestUrl: 'Copy latest URL',
      copied: 'Copied',
      downloadAsset: 'Download',
      viewOnGitHub: 'GitHub',
      authHint: 'Tip: Connect GitHub Auth in the top bar for private repos and 5,000 req/hr.',
      goToAuth: 'Connect GitHub Auth →',
      noMatchingAssets: 'No assets match your filter.',
      chartTitle: 'Download Analytics',
      chartBar: 'By Release',
      chartTrend: 'Trend',
      chartPlatforms: 'By Platform',
      chartFormats: 'By Format',
      metricTotal: 'Total',
      metricVelocity: 'Per Day',
      exportCsv: 'Export CSV',
      hidePrereleases: 'Hide pre-releases',
      shareAnalysis: 'Share',
      distributionTitle: 'Distribution',
      chartArch: 'Arch',
      tableAsset: 'Asset',
      tableType: 'Target',
      tableSize: 'Size',
      tableDownloads: 'Downloads',
      tableActions: 'Actions',
      clickBarHint: 'Hover to inspect · Click a release to expand',
      formatLabels: {
        Installer: 'Installers (.dmg / .exe / .msi)',
        Archive: 'Archives (.tar.gz / .zip)',
        LinuxPkg: 'Linux Packages (.deb / .rpm)',
        MobilePkg: 'Mobile (.apk / .ipa)',
        Other: 'Other / Checksums'
      },
      insights: {
        heading: 'Key Insights',
        dipAnomaly:
          '{tag} was live for {days} days yet received only {downloads} downloads (~{dropPct}% below {prevTag} and {nextTag}) — likely a skipped, yanked, or shadowed release.',
        quickHotfix:
          '{tag} was superseded by {nextTag} within {days}d ({downloads} downloads) — typical of a rapid hotfix.',
        trendUp:
          'Download momentum is growing: the last {window} releases averaged +{deltaPct}% more downloads than the prior {window}.',
        trendDown:
          'Download momentum cooled: the last {window} releases averaged -{deltaPct}% fewer downloads than the prior {window}.',
        trendSteady:
          'Adoption is steady across the last {window} releases with no sharp swings.',
        peakRelease:
          '{tag} is the most downloaded release ({downloads} downloads, {sharePct}% of total across loaded versions).',
        dominantPlatform:
          '{platform} is the primary target platform, accounting for {pct}% of all asset downloads.',
        archSplit:
          'Architecture split among labeled binaries: {armPct}% ARM64 vs {x64Pct}% x64.',
        sizeUp:
          'Binary size grew +{pct}% across the last {count} stable releases ({fromSize} → {toSize} avg).',
        sizeDown:
          'Binary size shrank -{pct}% across the last {count} stable releases ({fromSize} → {toSize} avg).',
        cadence:
          'Average release cadence is roughly once every {avgDays} days.'
      }
    }
  },
  zh: {
    hub: {
      seoTitle: 'GitHub 工具箱 — 链接转换、LLM 上下文打包与 Release 下载统计 | DownGit',
      seoDescription:
        '基于 DownGit 本地优先引擎的 GitHub 开发者工具箱：GitHub 链接转 jsDelivr CDN 与 SRI、目录转 LLM Markdown 上下文、Release 资产精确下载量统计。',
      seoKeywords:
        'GitHub 工具箱, GitHub 转 LLM 提示词, GitHub Release 下载量统计, GitHub 转 jsDelivr CDN, DownGit',
      eyebrow: 'GitHub 实用工具',
      h1: 'GitHub 工具箱',
      subtitle:
        '基于 DownGit 的 Git Trees 引擎与本地 OAuth 构建的浏览器原生工具——不经过服务器，同时支持公开与私有仓库。',
      openTool: '打开工具 →',
      ctaTitle: '需要把 GitHub 文件夹直接打包成 ZIP？',
      ctaDesc: '回到 DownGit 主下载器，可视化勾选文件树并在浏览器本地直接打包下载。',
      ctaButton: '打开 DownGit 下载器',
      cards: [
        {
          title: 'GitHub 链接工具',
          badge: '零 API',
          desc: '将任意 GitHub 链接即时转换为 Raw 直链、jsDelivr CDN（支持实时检测与 SHA-384 SRI）、Archive ZIP、sparse-checkout 与 degit 命令。',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'LLM 上下文打包器',
          badge: 'AI 提示词',
          desc: '将任意 GitHub 目录打包为带目录树和 Token 估算的纯净 Markdown，一键喂给 ChatGPT、Claude 或 Cursor——支持私有库。',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: 'Release 下载量统计',
          badge: '数据分析',
          desc: '查看 GitHub 网页端隐藏的每个 Release 安装包精确下载次数，对比各版本总下载量并复制最新稳定版直链。',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'GitHub 目录转 LLM 上下文打包器 — 一键生成 AI 代码提示词 | DownGit',
      seoDescription:
        '在浏览器本地将任意公开或私有 GitHub 目录打包为带 ASCII 目录树和 Token 估算的 Markdown 上下文文件，安全高效。',
      seoKeywords:
        'GitHub 目录转 LLM, GitHub 代码打包成 Markdown, GitHub 转提示词, gitingest 替代, 私有仓库转 LLM',
      h1: 'GitHub 目录转 LLM 上下文打包器',
      subtitle:
        '直接在浏览器拉取指定目录源码，自动过滤二进制与锁文件，生成带目录树与 Token 估算的纯净 Markdown 上下文。',
      inputLabel: 'GitHub 目录或文件链接（/tree/... 或 /blob/...）',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: '示例目录 (Next.js)',
      sampleDocs: '示例源码 (DownGit)',
      clearInput: '清空链接',
      packButton: '打包为 LLM 上下文',
      packing: '打包中...',
      cancel: '取消',
      skipLockfiles: '跳过锁文件与压缩产物（.lock / .min.js）',
      includeTree: '包含 ASCII 目录树',
      maxFileSizeLabel: '单文件上限',
      invalidUrl: '请输入有效的 github.com 目录（/tree/...）或文件（/blob/...）链接。',
      repoRootWarning:
        '请指定具体的子目录（/tree/分支/路径）或文件链接，避免将整个仓库拉入浏览器内存。',
      emptyAfterFilter: '过滤掉二进制、锁文件和超大文件后，没有剩余可打包的文本源码。',
      filesIncluded: '已打包文件',
      filesSkipped: '已跳过',
      estimatedTokens: '估算 Token',
      totalSize: '文本大小',
      copyAll: '复制全部',
      copied: '已复制',
      downloadMd: '下载 .md',
      previewHeading: '上下文预览',
      showFull: '显示完整预览',
      truncatedNote: '为保证流畅滚动，当前仅预览前 12,000 个字符。',
      authHint: '提示：点击顶栏或右侧 GitHub Auth 即可授权，支持私有仓库与 5,000 次/小时配额。',
      goToAuth: '前往连接 GitHub Auth →',
      phaseResolving: '正在获取 GitHub 目录树...',
      phaseFetching: '正在读取源码文件'
    },
    releases: {
      seoTitle: 'GitHub Release 下载量统计与资产直链 | DownGit',
      seoDescription:
        '查询任意 GitHub 仓库各版本 Release 安装包的精确下载次数、总下载量统计，按平台过滤文件并复制 latest 稳定下载链接。',
      seoKeywords:
        'GitHub Release 下载量统计, GitHub 安装包下载次数, GitHub Release 数据, latest 下载直链',
      h1: 'GitHub Release 下载量统计',
      subtitle:
        '一键查看 GitHub 网页端未展示的 Release 资产精确下载次数，按文件名筛选安装包并复制稳定的 latest 直链。',
      inputLabel: 'GitHub 仓库（owner/repo 或完整 URL）',
      examplesLabel: '示例：',
      placeholder: 'cli/cli 或 https://github.com/cli/cli',
      clearInput: '清空',
      fetchButton: '查询下载统计',
      fetching: '查询中...',
      invalidRepo: '请输入有效的仓库名（如 owner/repo）或 GitHub 仓库链接。',
      noReleases: '该仓库暂无已发布的 Release。',
      totalDownloads: '累计总下载量',
      totalBandwidth: '估算分发流量',
      avgVelocity: '平均日均下载',
      perDayUnit: '/天',
      latestRelease: '最新正式版',
      releasesCount: '已加载版本数',
      assetsCount: '资产文件数',
      filterPlaceholder: '按文件名筛选资产（如 macOS、arm64、.zip）...',
      latestBadge: '最新',
      prereleaseBadge: '预发布',
      downloadsLabel: '次下载',
      copyUrl: '复制链接',
      copyLatestUrl: '复制 latest 链接',
      copied: '已复制',
      downloadAsset: '下载',
      viewOnGitHub: 'GitHub',
      authHint: '提示：点击顶栏或右侧 GitHub Auth 即可授权，支持私有仓库与 5,000 次/小时配额。',
      goToAuth: '前往连接 GitHub Auth →',
      noMatchingAssets: '没有匹配筛选条件的资产文件。',
      chartTitle: '下载趋势与分布',
      chartBar: '版本柱状图',
      chartTrend: '趋势折线',
      chartPlatforms: '平台分布',
      chartFormats: '打包格式',
      metricTotal: '总量',
      metricVelocity: '日均',
      exportCsv: '导出 CSV',
      hidePrereleases: '隐藏预发布',
      shareAnalysis: '分享分析',
      distributionTitle: '分发构成',
      chartArch: '架构',
      tableAsset: '资产文件',
      tableType: '平台 / 格式',
      tableSize: '体积',
      tableDownloads: '下载量',
      tableActions: '操作',
      clickBarHint: '悬停查看数值 · 点击版本柱可展开详情',
      formatLabels: {
        Installer: '桌面安装器 (.dmg / .exe / .msi)',
        Archive: '压缩归档 (.tar.gz / .zip)',
        LinuxPkg: 'Linux 软件包 (.deb / .rpm)',
        MobilePkg: '移动端 (.apk / .ipa)',
        Other: '其他 / 校验文件'
      },
      insights: {
        heading: '智能分析结论',
        dipAnomaly:
          '{tag} 在线窗口长达 {days} 天但仅获 {downloads} 次下载（比前后版本 {prevTag} / {nextTag} 低约 {dropPct}%），推测曾被撤回、跳过或存在严重问题。',
        quickHotfix:
          '{tag} 发布仅 {days} 天即被 {nextTag} 替代（{downloads} 次下载），属于典型的快速热修复版本。',
        trendUp:
          '下载趋势向好：最近 {window} 个正式版的平均下载量较前 {window} 个版本增长 +{deltaPct}%。',
        trendDown:
          '下载趋势回落：最近 {window} 个正式版的平均下载量较前 {window} 个版本下降 -{deltaPct}%。',
        trendSteady:
          '近期版本下载表现平稳，最近 {window} 个正式版与此前相比无明显波动。',
        peakRelease:
          '{tag} 是当前下载量最高的版本（{downloads} 次，占已加载总下载量的 {sharePct}%）。',
        dominantPlatform:
          '{platform} 是最核心的目标平台，贡献了全部分发资产 {pct}% 的下载量。',
        archSplit:
          '可识别架构的二进制包中：ARM64 占 {armPct}%，x64 占 {x64Pct}%。',
        sizeUp:
          '安装包体积呈上升趋势：近 {count} 个正式版平均体积增长 +{pct}%（{fromSize} → {toSize}）。',
        sizeDown:
          '安装包体积有所精简：近 {count} 个正式版平均体积下降 -{pct}%（{fromSize} → {toSize}）。',
        cadence:
          '正式版平均发布周期约为每 {avgDays} 天一次。'
      }
    }
  },
  ja: {
    hub: {
      seoTitle: 'GitHub ツール — リンク変換・LLM コンテキスト作成・Release 統計 | DownGit',
      seoDescription:
        'DownGit のブラウザ完結型 GitHub ツール集：CDN/SRI 変換、フォルダの LLM 用 Markdown パック、Release ダウンロード数集計。',
      seoKeywords: 'GitHub ツール, GitHub LLM プロンプト, GitHub Release ダウンロード数, jsDelivr SRI',
      eyebrow: 'GitHub ユーティリティ',
      h1: 'GitHub ツール',
      subtitle:
        'Git Trees API とローカル OAuth を活用したブラウザ完結型ツール。サーバー送信なしで公開・非公開リポジトリに対応します。',
      openTool: 'ツールを開く →',
      ctaTitle: 'GitHub フォルダを ZIP でダウンロードしますか？',
      ctaDesc: 'DownGit メイン画面でファイルツリーを確認し、必要なフォルダだけを ZIP 化できます。',
      ctaButton: 'DownGit を開く',
      cards: [
        {
          title: 'GitHub リンクツール',
          badge: 'API不要',
          desc: 'Raw URL、jsDelivr CDN（疎通・SHA-384 SRI 確認付き）、Archive ZIP、sparse-checkout / degit コマンドへ即座に変換。',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'LLM コンテキストパック',
          badge: 'AI プロンプト',
          desc: 'GitHub フォルダをツリー構造とトークン見積もり付きの Markdown にまとめ、ChatGPT / Claude / Cursor にそのまま渡せます。',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: 'Release ダウンロード統計',
          badge: '統計',
          desc: 'GitHub 画面では見られない各 Release アセットの正確なダウンロード数を確認し、latest 直リンクをコピーできます。',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'GitHub フォルダ LLM コンテキストパック — Markdown 生成 | DownGit',
      seoDescription:
        '公開・非公開 GitHub フォルダをブラウザ内で LLM 向け Markdown コンテキストにまとめ、トークン数を見積もります。',
      seoKeywords: 'GitHub LLM パック, GitHub Markdown 変換, リポジトリ プロンプト化',
      h1: 'GitHub フォルダ → LLM コンテキストパック',
      subtitle:
        'バイナリやロックファイルを自動除外し、ディレクトリツリーとトークン見積もり付きの Markdown を生成します。',
      inputLabel: 'GitHub フォルダまたはファイル URL (/tree/... または /blob/...)',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: 'サンプル (Next.js)',
      sampleDocs: 'サンプル (DownGit)',
      clearInput: 'クリア',
      packButton: 'LLM 用にパック',
      packing: '作成中...',
      cancel: 'キャンセル',
      skipLockfiles: 'ロックファイル・圧縮ファイルを除外',
      includeTree: 'ASCII ディレクトリツリーを含める',
      maxFileSizeLabel: '最大ファイルサイズ',
      invalidUrl: '有効な github.com のフォルダ (/tree/...) またはファイル (/blob/...) URL を入力してください。',
      repoRootWarning: 'メモリ負荷を避けるため、サブフォルダ (/tree/branch/path) またはファイル URL を指定してください。',
      emptyAfterFilter: 'フィルタ後に残るテキストファイルがありませんでした。',
      filesIncluded: '収録ファイル',
      filesSkipped: '除外',
      estimatedTokens: '推定トークン',
      totalSize: '出力サイズ',
      copyAll: 'すべてコピー',
      copied: 'コピー済み',
      downloadMd: '.md をダウンロード',
      previewHeading: 'プレビュー',
      showFull: '全体を表示',
      truncatedNote: '快適に表示するため最初の 12,000 文字のみ表示しています。',
      authHint: 'ヒント：上部の GitHub Auth ボタンから接続すると、非公開リポジトリや 5,000 回/時の上限が利用できます。',
      goToAuth: 'GitHub Auth に接続 →',
      phaseResolving: 'ファイルツリーを取得中...',
      phaseFetching: 'ソースファイルを取得中'
    },
    releases: {
      seoTitle: 'GitHub Release ダウンロード数統計 & アセットリンク | DownGit',
      seoDescription:
        'GitHub Release の各アセットの正確なダウンロード数やバージョン別合計を確認し、latest 直リンクをコピーします。',
      seoKeywords: 'GitHub Release ダウンロード数, GitHub アセット統計, latest リンク',
      h1: 'GitHub Release ダウンロード統計',
      subtitle:
        'GitHub Web UI では非表示の各アセットの正確なダウンロード数を取得し、ファイル名で絞り込んで latest リンクをコピーできます。',
      inputLabel: 'GitHub リポジトリ (owner/repo または URL)',
      examplesLabel: '例：',
      placeholder: 'cli/cli または https://github.com/cli/cli',
      clearInput: 'クリア',
      fetchButton: '統計を取得',
      fetching: '取得中...',
      invalidRepo: 'owner/repo または https://github.com/owner/repo 形式で入力してください。',
      noReleases: '公開された Release が見つかりませんでした。',
      totalDownloads: '総ダウンロード数',
      totalBandwidth: '推定転送量',
      avgVelocity: '平均日次 DL',
      perDayUnit: '/日',
      latestRelease: '最新リリース',
      releasesCount: '取得リリース数',
      assetsCount: 'アセット数',
      filterPlaceholder: 'ファイル名で絞り込み (例: macOS, arm64, .zip)...',
      latestBadge: 'Latest',
      prereleaseBadge: 'Pre-release',
      downloadsLabel: 'DL',
      copyUrl: 'URL コピー',
      copyLatestUrl: 'latest URL コピー',
      copied: 'コピー済み',
      downloadAsset: 'ダウンロード',
      viewOnGitHub: 'GitHub',
      authHint: 'ヒント：上部の GitHub Auth ボタンから接続すると、非公開リポジトリや 5,000 回/時の上限が利用できます。',
      goToAuth: 'GitHub Auth に接続 →',
      noMatchingAssets: '条件に一致するアセットがありません。',
      chartTitle: 'ダウンロード分析',
      chartBar: 'バージョン別',
      chartTrend: '推移グラフ',
      chartPlatforms: 'OS プラットフォーム別',
      chartFormats: 'パッケージ形式別',
      metricTotal: '累計',
      metricVelocity: '日次平均',
      exportCsv: 'CSV 出力',
      hidePrereleases: 'プレリリースを除外',
      shareAnalysis: '共有',
      distributionTitle: '配信内訳',
      chartArch: 'アーキテクチャ',
      tableAsset: 'アセット',
      tableType: '対象 / 形式',
      tableSize: 'サイズ',
      tableDownloads: 'DL 数',
      tableActions: '操作',
      clickBarHint: 'ホバーで詳細表示 · クリックで下のバージョンを展開',
      formatLabels: {
        Installer: 'インストーラー (.dmg / .exe / .msi)',
        Archive: 'アーカイブ (.tar.gz / .zip)',
        LinuxPkg: 'Linux パッケージ (.deb / .rpm)',
        MobilePkg: 'モバイル (.apk / .ipa)',
        Other: 'その他 / チェックサム'
      },
      insights: {
        heading: '分析インサイト',
        dipAnomaly:
          '{tag} は {days} 日間公開されていましたがダウンロード数は {downloads} 件にとどまり（前後の {prevTag} / {nextTag} より約 {dropPct}% 減少）、スキップまたは差し替えられた可能性があります。',
        quickHotfix:
          '{tag} は {days} 日以内に {nextTag} で置き換えられました（{downloads} 件）— 迅速なホットフィックスの傾向です。',
        trendUp:
          'ダウンロード数は増加傾向です：直近 {window} バージョンの平均は前 {window} バージョン比 +{deltaPct}% です。',
        trendDown:
          'ダウンロード数は減少傾向です：直近 {window} バージョンの平均は前 {window} バージョン比 -{deltaPct}% です。',
        trendSteady:
          '直近 {window} バージョンのダウンロード数は安定しており、大きな変動はありません。',
        peakRelease:
          '{tag} が最多ダウンロードを記録しています（{downloads} 件、全体の {sharePct}%）。',
        dominantPlatform:
          '主要プラットフォームは {platform} で、全アセットダウンロードの {pct}% を占めています。',
        archSplit:
          'アーキテクチャ比率：ARM64 が {armPct}%、x64 が {x64Pct}% です。',
        sizeUp:
          'バイナリサイズ増加：直近 {count} 安定版の平均サイズが +{pct}% 増えました（{fromSize} → {toSize}）。',
        sizeDown:
          'バイナリサイズ縮小：直近 {count} 安定版の平均サイズが -{pct}% 減りました（{fromSize} → {toSize}）。',
        cadence:
          '安定版リリースの平均間隔は約 {avgDays} 日ごとです。'
      }
    }
  },
  pt: {
    hub: {
      seoTitle: 'Ferramentas GitHub — Links, Empacotador LLM e Estatísticas de Release | DownGit',
      seoDescription:
        'Utilitários GitHub direto no navegador: conversor CDN/SRI, empacotador de pastas para prompts LLM e contagem de downloads de Releases.',
      seoKeywords: 'ferramentas GitHub, GitHub para LLM, downloads release GitHub, jsDelivr SRI',
      eyebrow: 'Utilitários GitHub',
      h1: 'Ferramentas GitHub',
      subtitle:
        'Utilitários rápidos no navegador baseados no motor Git Trees e OAuth local do DownGit — funciona com repositórios públicos e privados.',
      openTool: 'Abrir ferramenta →',
      ctaTitle: 'Precisa baixar uma pasta do GitHub em ZIP?',
      ctaDesc: 'Use o downloader principal do DownGit para visualizar os arquivos e gerar o ZIP localmente.',
      ctaButton: 'Abrir DownGit',
      cards: [
        {
          title: 'Ferramentas de Link',
          badge: 'Zero API',
          desc: 'Converta URLs do GitHub em Raw, jsDelivr CDN (com verificação e SRI SHA-384), Archive ZIP, sparse-checkout e degit.',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'Empacotador LLM',
          badge: 'Prompt IA',
          desc: 'Transforme qualquer pasta do GitHub em Markdown limpo com árvore ASCII e estimativa de tokens para ChatGPT, Claude ou Cursor.',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: 'Estatísticas de Release',
          badge: 'Análise',
          desc: 'Veja a contagem exata de downloads de cada arquivo de Release no GitHub e copie links estáveis latest.',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'Pasta GitHub para Contexto LLM — Markdown para IA | DownGit',
      seoDescription:
        'Empacote qualquer pasta pública ou privada do GitHub em um Markdown pronto para LLM com árvore de diretórios e contagem de tokens.',
      seoKeywords: 'GitHub para LLM, pasta GitHub para Markdown, prompt de repositório',
      h1: 'Empacotador de Pasta GitHub para LLM',
      subtitle:
        'Busque arquivos direto no navegador, ignore binários e lockfiles e exporte um Markdown limpo com estimativa de tokens.',
      inputLabel: 'URL de pasta ou arquivo do GitHub (/tree/... ou /blob/...)',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: 'Exemplo (Next.js)',
      sampleDocs: 'Exemplo (DownGit)',
      clearInput: 'Limpar',
      packButton: 'Gerar para LLM',
      packing: 'Empacotando...',
      cancel: 'Cancelar',
      skipLockfiles: 'Ignorar lockfiles e arquivos minificados',
      includeTree: 'Incluir árvore ASCII de diretórios',
      maxFileSizeLabel: 'Tamanho máx.',
      invalidUrl: 'Informe uma URL válida de pasta (/tree/...) ou arquivo (/blob/...) do github.com.',
      repoRootWarning: 'Especifique uma subpasta (/tree/branch/caminho) ou arquivo para evitar carregar o repo inteiro.',
      emptyAfterFilter: 'Nenhum arquivo de texto restou após filtrar binários, lockfiles e tamanho.',
      filesIncluded: 'Arquivos',
      filesSkipped: 'Ignorados',
      estimatedTokens: 'Tokens est.',
      totalSize: 'Tamanho',
      copyAll: 'Copiar tudo',
      copied: 'Copiado',
      downloadMd: 'Baixar .md',
      previewHeading: 'Pré-visualização',
      showFull: 'Mostrar completo',
      truncatedNote: 'Exibindo os primeiros 12.000 caracteres para melhor desempenho.',
      authHint: 'Dica: Conecte o GitHub Auth na barra superior para repos privados e 5.000 req/h.',
      goToAuth: 'Conectar GitHub Auth →',
      phaseResolving: 'Lendo árvore de arquivos...',
      phaseFetching: 'Baixando arquivos'
    },
    releases: {
      seoTitle: 'Estatísticas de Downloads de Releases do GitHub | DownGit',
      seoDescription:
        'Consulte a contagem exata de downloads por arquivo de Release no GitHub, filtre binários e copie URLs latest.',
      seoKeywords: 'downloads release GitHub, estatísticas release GitHub, link latest release',
      h1: 'Estatísticas de Releases do GitHub',
      subtitle:
        'Veja a contagem exata de downloads de cada asset de Release, filtre por plataforma e copie links estáveis latest.',
      inputLabel: 'Repositório GitHub (owner/repo ou URL)',
      examplesLabel: 'Exemplos:',
      placeholder: 'cli/cli ou https://github.com/cli/cli',
      clearInput: 'Limpar',
      fetchButton: 'Buscar Dados',
      fetching: 'Buscando...',
      invalidRepo: 'Informe um repositório válido como owner/repo ou https://github.com/owner/repo.',
      noReleases: 'Nenhuma release publicada encontrada para este repositório.',
      totalDownloads: 'Total de Downloads',
      totalBandwidth: 'Tráfego Est.',
      avgVelocity: 'Média Diária',
      perDayUnit: '/dia',
      latestRelease: 'Última Release',
      releasesCount: 'Releases Carregadas',
      assetsCount: 'Assets',
      filterPlaceholder: 'Filtrar assets por nome (ex: macOS, arm64, .zip)...',
      latestBadge: 'Latest',
      prereleaseBadge: 'Pré-lançamento',
      downloadsLabel: 'downloads',
      copyUrl: 'Copiar URL',
      copyLatestUrl: 'Copiar URL latest',
      copied: 'Copiado',
      downloadAsset: 'Baixar',
      viewOnGitHub: 'GitHub',
      authHint: 'Dica: Conecte o GitHub Auth na barra superior para repos privados e 5.000 req/h.',
      goToAuth: 'Conectar GitHub Auth →',
      noMatchingAssets: 'Nenhum asset corresponde ao filtro.',
      chartTitle: 'Análise de Downloads',
      chartBar: 'Por Versão',
      chartTrend: 'Tendência',
      chartPlatforms: 'Por Plataforma',
      chartFormats: 'Por Formato',
      metricTotal: 'Total',
      metricVelocity: 'Por Dia',
      exportCsv: 'Exportar CSV',
      hidePrereleases: 'Ocultar pré-lançamentos',
      shareAnalysis: 'Compartilhar',
      distributionTitle: 'Distribuição',
      chartArch: 'Arquitetura',
      tableAsset: 'Arquivo',
      tableType: 'Alvo / Formato',
      tableSize: 'Tamanho',
      tableDownloads: 'Downloads',
      tableActions: 'Ações',
      clickBarHint: 'Passe o mouse para ver · Clique para expandir abaixo',
      formatLabels: {
        Installer: 'Instaladores (.dmg / .exe / .msi)',
        Archive: 'Arquivos (.tar.gz / .zip)',
        LinuxPkg: 'Pacotes Linux (.deb / .rpm)',
        MobilePkg: 'Mobile (.apk / .ipa)',
        Other: 'Outros / Checksums'
      },
      insights: {
        heading: 'Principais Insights',
        dipAnomaly:
          '{tag} ficou ativo por {days} dias, mas teve apenas {downloads} downloads (~{dropPct}% abaixo de {prevTag} e {nextTag}) — provável versão pulada ou substituída.',
        quickHotfix:
          '{tag} foi substituído por {nextTag} em {days}d ({downloads} downloads) — padrão típico de hotfix rápido.',
        trendUp:
          'Adoção em alta: as últimas {window} versões tiveram média +{deltaPct}% maior que as {window} anteriores.',
        trendDown:
          'Adoção em queda: as últimas {window} versões tiveram média -{deltaPct}% menor que as {window} anteriores.',
        trendSteady:
          'A adoção segue estável nas últimas {window} versões, sem oscilações bruscas.',
        peakRelease:
          '{tag} é a versão mais baixada ({downloads} downloads, {sharePct}% do total carregado).',
        dominantPlatform:
          '{platform} é a plataforma dominante, concentrando {pct}% de todos os downloads.',
        archSplit:
          'Distribuição por arquitetura: {armPct}% ARM64 vs {x64Pct}% x64.',
        sizeUp:
          'Tamanho dos binários cresceu +{pct}% nas últimas {count} versões ({fromSize} → {toSize}).',
        sizeDown:
          'Tamanho dos binários reduziu -{pct}% nas últimas {count} versões ({fromSize} → {toSize}).',
        cadence:
          'Cadência média de lançamento: cerca de uma versão a cada {avgDays} dias.'
      }
    }
  },
  es: {
    hub: {
      seoTitle: 'Herramientas GitHub — Enlaces, Empaquetador LLM y Estadísticas de Releases | DownGit',
      seoDescription:
        'Utilidades GitHub en tu navegador: conversor CDN/SRI, empaquetador de carpetas para prompts LLM y conteo de descargas de Releases.',
      seoKeywords: 'herramientas GitHub, GitHub a LLM, descargas release GitHub, jsDelivr SRI',
      eyebrow: 'Utilidades GitHub',
      h1: 'Herramientas GitHub',
      subtitle:
        'Herramientas rápidas en el navegador basadas en Git Trees y OAuth local de DownGit — funciona con repositorios públicos y privados.',
      openTool: 'Abrir herramienta →',
      ctaTitle: '¿Necesitas descargar una carpeta de GitHub en ZIP?',
      ctaDesc: 'Usa el descargador principal de DownGit para previsualizar archivos y crear el ZIP localmente.',
      ctaButton: 'Abrir DownGit',
      cards: [
        {
          title: 'Herramientas de Enlaces',
          badge: 'Cero API',
          desc: 'Convierte URLs de GitHub en Raw, jsDelivr CDN (con prueba en vivo y SRI SHA-384), Archive ZIP, sparse-checkout y degit.',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'Empaquetador LLM',
          badge: 'Prompt IA',
          desc: 'Empaqueta cualquier carpeta de GitHub en Markdown limpio con árbol ASCII y estimación de tokens para ChatGPT, Claude o Cursor.',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: 'Estadísticas de Releases',
          badge: 'Analítica',
          desc: 'Consulta las descargas exactas de cada archivo de Release en GitHub y copia enlaces estables latest.',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'Carpeta GitHub a Contexto LLM — Markdown para IA | DownGit',
      seoDescription:
        'Empaqueta cualquier carpeta pública o privada de GitHub en un Markdown listo para LLM con árbol de directorios y conteo de tokens.',
      seoKeywords: 'GitHub a LLM, carpeta GitHub a Markdown, prompt de repositorio',
      h1: 'Empaquetador de Carpeta GitHub para LLM',
      subtitle:
        'Obtén archivos directo en tu navegador, filtra binarios y lockfiles y exporta un Markdown limpio con estimación de tokens.',
      inputLabel: 'URL de carpeta o archivo de GitHub (/tree/... o /blob/...)',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: 'Ejemplo (Next.js)',
      sampleDocs: 'Ejemplo (DownGit)',
      clearInput: 'Limpiar',
      packButton: 'Empaquetar para LLM',
      packing: 'Empaquetando...',
      cancel: 'Cancelar',
      skipLockfiles: 'Omitir lockfiles y archivos minificados',
      includeTree: 'Incluir árbol ASCII de directorios',
      maxFileSizeLabel: 'Tamaño máx.',
      invalidUrl: 'Introduce una URL válida de carpeta (/tree/...) o archivo (/blob/...) de github.com.',
      repoRootWarning: 'Especifica una subcarpeta (/tree/rama/ruta) o archivo para evitar cargar todo el repositorio.',
      emptyAfterFilter: 'No quedaron archivos de texto tras filtrar binarios, lockfiles y límites de tamaño.',
      filesIncluded: 'Archivos',
      filesSkipped: 'Omitidos',
      estimatedTokens: 'Tokens est.',
      totalSize: 'Tamaño',
      copyAll: 'Copiar todo',
      copied: 'Copiado',
      downloadMd: 'Descargar .md',
      previewHeading: 'Vista previa',
      showFull: 'Mostrar todo',
      truncatedNote: 'Mostrando los primeros 12,000 caracteres para mayor fluidez.',
      authHint: 'Consejo: Conecta GitHub Auth en la barra superior para repos privados y 5,000 req/h.',
      goToAuth: 'Conectar GitHub Auth →',
      phaseResolving: 'Resolviendo árbol de archivos...',
      phaseFetching: 'Obteniendo archivos'
    },
    releases: {
      seoTitle: 'Estadísticas de Descargas de Releases de GitHub | DownGit',
      seoDescription:
        'Consulta el conteo exacto de descargas de cada asset de Release en GitHub, filtra binarios y copia enlaces latest.',
      seoKeywords: 'descargas release GitHub, estadísticas release GitHub, enlace latest release',
      h1: 'Estadísticas de Releases de GitHub',
      subtitle:
        'Consulta las descargas exactas ocultas en la web de GitHub, filtra instaladores y copia enlaces estables latest.',
      inputLabel: 'Repositorio GitHub (owner/repo o URL)',
      examplesLabel: 'Ejemplos:',
      placeholder: 'cli/cli o https://github.com/cli/cli',
      clearInput: 'Limpiar',
      fetchButton: 'Consultar',
      fetching: 'Consultando...',
      invalidRepo: 'Introduce un repositorio válido como owner/repo o https://github.com/owner/repo.',
      noReleases: 'No se encontraron releases publicadas en este repositorio.',
      totalDownloads: 'Descargas Totales',
      totalBandwidth: 'Tráfico Est.',
      avgVelocity: 'Media Diaria',
      perDayUnit: '/día',
      latestRelease: 'Última Release',
      releasesCount: 'Releases Cargadas',
      assetsCount: 'Assets',
      filterPlaceholder: 'Filtrar assets por nombre (ej. macOS, arm64, .zip)...',
      latestBadge: 'Latest',
      prereleaseBadge: 'Pre-release',
      downloadsLabel: 'descargas',
      copyUrl: 'Copiar URL',
      copyLatestUrl: 'Copiar URL latest',
      copied: 'Copiado',
      downloadAsset: 'Descargar',
      viewOnGitHub: 'GitHub',
      authHint: 'Consejo: Conecta GitHub Auth en la barra superior para repos privados y 5,000 req/h.',
      goToAuth: 'Conectar GitHub Auth →',
      noMatchingAssets: 'Ningún asset coincide con el filtro.',
      chartTitle: 'Análisis de Descargas',
      chartBar: 'Por Versión',
      chartTrend: 'Tendencia',
      chartPlatforms: 'Por Plataforma',
      chartFormats: 'Por Formato',
      metricTotal: 'Total',
      metricVelocity: 'Por Día',
      exportCsv: 'Exportar CSV',
      hidePrereleases: 'Ocultar pre-releases',
      shareAnalysis: 'Compartir',
      distributionTitle: 'Distribución',
      chartArch: 'Arquitectura',
      tableAsset: 'Archivo',
      tableType: 'Plataforma / Formato',
      tableSize: 'Tamaño',
      tableDownloads: 'Descargas',
      tableActions: 'Acciones',
      clickBarHint: 'Pasa el cursor para ver · Haz clic para expandir abajo',
      formatLabels: {
        Installer: 'Instaladores (.dmg / .exe / .msi)',
        Archive: 'Archivos (.tar.gz / .zip)',
        LinuxPkg: 'Paquetes Linux (.deb / .rpm)',
        MobilePkg: 'Móvil (.apk / .ipa)',
        Other: 'Otros / Checksums'
      },
      insights: {
        heading: 'Conclusiones Clave',
        dipAnomaly:
          '{tag} estuvo activo {days} días pero solo sumó {downloads} descargas (~{dropPct}% menos que {prevTag} y {nextTag}) — posible versión omitida o reemplazada.',
        quickHotfix:
          '{tag} fue reemplazado por {nextTag} en {days}d ({downloads} descargas) — típico de un hotfix rápido.',
        trendUp:
          'Tendencia al alza: las últimas {window} versiones promediaron +{deltaPct}% más descargas que las {window} anteriores.',
        trendDown:
          'Tendencia a la baja: las últimas {window} versiones promediaron -{deltaPct}% menos descargas que las {window} anteriores.',
        trendSteady:
          'La adopción se mantiene estable en las últimas {window} versiones sin cambios bruscos.',
        peakRelease:
          '{tag} es la versión más descargada ({downloads} descargas, {sharePct}% del total cargado).',
        dominantPlatform:
          '{platform} es la plataforma principal con el {pct}% de todas las descargas.',
        archSplit:
          'Distribución por arquitectura: {armPct}% ARM64 frente a {x64Pct}% x64.',
        sizeUp:
          'El tamaño binario creció +{pct}% en las últimas {count} versiones ({fromSize} → {toSize}).',
        sizeDown:
          'El tamaño binario se redujo -{pct}% en las últimas {count} versiones ({fromSize} → {toSize}).',
        cadence:
          'Ritmo medio de publicación: aproximadamente cada {avgDays} días.'
      }
    }
  },
  ko: {
    hub: {
      seoTitle: 'GitHub 도구 — 링크 변환, LLM 컨텍스트 패커, 릴리스 통계 | DownGit',
      seoDescription:
        'DownGit의 브라우저 네이티브 GitHub 유틸리티: jsDelivr CDN/SRI 변환, 폴더 LLM Markdown 변환, 릴리스 다운로드 수 조회.',
      seoKeywords: 'GitHub 도구, GitHub LLM 프롬프트, GitHub 릴리스 다운로드 수, jsDelivr SRI',
      eyebrow: 'GitHub 유틸리티',
      h1: 'GitHub 도구',
      subtitle:
        'DownGit의 Git Trees 엔진과 로컬 OAuth로 동작하는 브라우저 도구입니다. 서버 업로드 없이 공개·비공개 저장소를 모두 지원합니다.',
      openTool: '도구 열기 →',
      ctaTitle: 'GitHub 폴더를 ZIP으로 다운로드하시겠습니까?',
      ctaDesc: 'DownGit 메인 다운로더에서 파일 트리를 확인하고 필요한 폴더만 로컬에서 ZIP으로 묶을 수 있습니다.',
      ctaButton: 'DownGit 열기',
      cards: [
        {
          title: 'GitHub 링크 도구',
          badge: 'API 불필요',
          desc: 'GitHub URL을 Raw, jsDelivr CDN(실시간 확인 및 SHA-384 SRI 포함), Archive ZIP, sparse-checkout, degit 명령어로 변환합니다.',
          pathSuffix: '/tools/links/'
        },
        {
          title: 'LLM 컨텍스트 패커',
          badge: 'AI 프롬프트',
          desc: 'GitHub 폴더를 디렉터리 트리와 토큰 추정치가 포함된 깔끔한 Markdown으로 묶어 ChatGPT, Claude, Cursor에 바로 전달합니다.',
          pathSuffix: '/tools/llm-pack/'
        },
        {
          title: '릴리스 다운로드 통계',
          badge: '통계',
          desc: 'GitHub 웹에 표시되지 않는 각 Release 에셋의 정확한 다운로드 수를 확인하고 안정적인 latest 링크를 복사합니다.',
          pathSuffix: '/tools/releases/'
        }
      ]
    },
    llmPack: {
      seoTitle: 'GitHub 폴더 LLM 컨텍스트 패커 — Markdown 프롬프트 생성 | DownGit',
      seoDescription:
        '공개 또는 비공개 GitHub 폴더를 브라우저에서 디렉터리 트리와 토큰 계산이 포함된 LLM용 Markdown으로 변환합니다.',
      seoKeywords: 'GitHub LLM 변환, GitHub 폴더 Markdown, 저장소 프롬프트',
      h1: 'GitHub 폴더 → LLM 컨텍스트 패커',
      subtitle:
        '바이너리와 잠금 파일을 자동 제외하고, 디렉터리 트리와 토큰 추정치가 포함된 Markdown 컨텍스트를 생성합니다.',
      inputLabel: 'GitHub 폴더 또는 파일 URL (/tree/... 또는 /blob/...)',
      placeholder: 'https://github.com/owner/repo/tree/main/src',
      sampleFolder: '예제 폴더 (Next.js)',
      sampleDocs: '예제 코드 (DownGit)',
      clearInput: '지우기',
      packButton: 'LLM용으로 묶기',
      packing: '변환 중...',
      cancel: '취소',
      skipLockfiles: '잠금 파일 및 압축 파일 제외',
      includeTree: 'ASCII 디렉터리 트리 포함',
      maxFileSizeLabel: '최대 파일 크기',
      invalidUrl: '유효한 github.com 폴더(/tree/...) 또는 파일(/blob/...) URL을 입력하세요.',
      repoRootWarning: '전체 저장소 로드를 피하려면 하위 폴더(/tree/브랜치/경로) 또는 파일 URL을 지정하세요.',
      emptyAfterFilter: '바이너리, 잠금 파일, 크기 제한 필터링 후 남은 텍스트 파일이 없습니다.',
      filesIncluded: '포함된 파일',
      filesSkipped: '건너뜀',
      estimatedTokens: '예상 토큰',
      totalSize: '출력 크기',
      copyAll: '전체 복사',
      copied: '복사됨',
      downloadMd: '.md 다운로드',
      previewHeading: '미리보기',
      showFull: '전체 보기',
      truncatedNote: '원활한 스크롤을 위해 처음 12,000자만 표시합니다.',
      authHint: '팁: 상단 바의 GitHub Auth를 연결하면 비공개 저장소와 시간당 5,000회 한도를 바로 사용할 수 있습니다.',
      goToAuth: 'GitHub Auth 연결 →',
      phaseResolving: '파일 트리 조회 중...',
      phaseFetching: '소스 파일 가져오는 중'
    },
    releases: {
      seoTitle: 'GitHub 릴리스 다운로드 통계 및 에셋 링크 | DownGit',
      seoDescription:
        'GitHub 릴리스별 에셋의 정확한 다운로드 수와 버전 합계를 조회하고 latest 직링크를 복사합니다.',
      seoKeywords: 'GitHub 릴리스 다운로드 수, GitHub 에셋 통계, latest 릴리스 링크',
      h1: 'GitHub 릴리스 다운로드 통계',
      subtitle:
        'GitHub 웹에서 숨겨진 각 에셋의 정확한 다운로드 수를 확인하고 파일명으로 필터링해 latest 링크를 복사하세요.',
      inputLabel: 'GitHub 저장소 (owner/repo 또는 URL)',
      examplesLabel: '예시:',
      placeholder: 'cli/cli 또는 https://github.com/cli/cli',
      clearInput: '지우기',
      fetchButton: '통계 조회',
      fetching: '조회 중...',
      invalidRepo: 'owner/repo 또는 https://github.com/owner/repo 형식으로 입력하세요.',
      noReleases: '공개된 릴리스를 찾을 수 없습니다.',
      totalDownloads: '총 다운로드',
      totalBandwidth: '추정 트래픽',
      avgVelocity: '일평균 다운로드',
      perDayUnit: '/일',
      latestRelease: '최신 릴리스',
      releasesCount: '조회된 릴리스',
      assetsCount: '에셋 수',
      filterPlaceholder: '파일명으로 에셋 필터링 (예: macOS, arm64, .zip)...',
      latestBadge: 'Latest',
      prereleaseBadge: '사전 릴리스',
      downloadsLabel: '다운로드',
      copyUrl: 'URL 복사',
      copyLatestUrl: 'latest URL 복사',
      copied: '복사됨',
      downloadAsset: '다운로드',
      viewOnGitHub: 'GitHub',
      authHint: '팁: 상단 바의 GitHub Auth를 연결하면 비공개 저장소와 시간당 5,000회 한도를 바로 사용할 수 있습니다.',
      goToAuth: 'GitHub Auth 연결 →',
      noMatchingAssets: '필터와 일치하는 에셋이 없습니다.',
      chartTitle: '다운로드 분석',
      chartBar: '버전별 막대',
      chartTrend: '추세선',
      chartPlatforms: '플랫폼별',
      chartFormats: '패키지 형식별',
      metricTotal: '전체',
      metricVelocity: '일평균',
      exportCsv: 'CSV 내보내기',
      hidePrereleases: '사전 릴리스 숨기기',
      shareAnalysis: '공유',
      distributionTitle: '배포 분포',
      chartArch: '아키텍처',
      tableAsset: '에셋',
      tableType: '플랫폼 / 형식',
      tableSize: '크기',
      tableDownloads: '다운로드',
      tableActions: '작업',
      clickBarHint: '마우스를 올려 수치 확인 · 클릭하면 아래 버전이 펼쳐집니다',
      formatLabels: {
        Installer: '설치 파일 (.dmg / .exe / .msi)',
        Archive: '압축 파일 (.tar.gz / .zip)',
        LinuxPkg: 'Linux 패키지 (.deb / .rpm)',
        MobilePkg: '모바일 (.apk / .ipa)',
        Other: '기타 / 체크섬'
      },
      insights: {
        heading: '핵심 분석 인사이트',
        dipAnomaly:
          '{tag} 버전은 {days}일간 유지되었으나 다운로드가 {downloads}회에 그쳤습니다({prevTag}·{nextTag} 대비 약 {dropPct}% 낮음) — 건너뛰거나 철회된 릴리스일 수 있습니다.',
        quickHotfix:
          '{tag} 버전은 {days}일 만에 {nextTag}로 대체되었습니다({downloads}회) — 전형적인 긴급 핫픽스 패턴입니다.',
        trendUp:
          '다운로드 상승세: 최근 {window}개 릴리스 평균이 이전 {window}개 대비 +{deltaPct}% 증가했습니다.',
        trendDown:
          '다운로드 하락세: 최근 {window}개 릴리스 평균이 이전 {window}개 대비 -{deltaPct}% 감소했습니다.',
        trendSteady:
          '최근 {window}개 릴리스의 다운로드 추이가 큰 변동 없이 안정적입니다.',
        peakRelease:
          '{tag} 버전이 가장 많은 다운로드를 기록했습니다({downloads}회, 전체의 {sharePct}%).',
        dominantPlatform:
          '{platform} 플랫폼이 전체 다운로드의 {pct}%를 차지하는 주력 타깃입니다.',
        archSplit:
          '아키텍처 비중: ARM64 {armPct}% vs x64 {x64Pct}%.',
        sizeUp:
          '바이너리 크기 증가: 최근 {count}개 안정 버전 평균 크기가 +{pct}% 늘었습니다({fromSize} → {toSize}).',
        sizeDown:
          '바이너리 크기 감소: 최근 {count}개 안정 버전 평균 크기가 -{pct}% 줄었습니다({fromSize} → {toSize}).',
        cadence:
          '안정 버전 평균 배포 주기는 약 {avgDays}일입니다.'
      }
    }
  }
};

export function getToolsCopy(locale: Locale = 'en'): ToolsCopyBundle {
  return TOOLS_COPY[locale] || TOOLS_COPY.en;
}
