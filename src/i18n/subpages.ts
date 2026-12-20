import type { Locale } from './config';

export interface SubpageCopy {
  nav: {
    downloader: string;
    guides: string;
    urlConverter: string;
    allGuides: string;
    home: string;
    moreTools: string;
    languageLabel: string;
  };
  converter: {
    seoTitle: string;
    seoDescription: string;
    seoKeywords: string;
    h1: string;
    subtitleBeforeCode: string;
    subtitleAfterCode: string;
    inputLabel: string;
    clearInput: string;
    invalidUrl: string;
    open: string;
    copy: string;
    copied: string;
    downgitLabel: string;
    downgitHint: string;
    rawLabel: string;
    rawHintBlob: string;
    rawHintTree: string;
    jsdelivrLabel: string;
    jsdelivrHint: string;
    archiveLabel: string;
    archiveHintPrefix: string;
    archiveHintSuffix: string;
    sparseLabel: string;
    sparseHint: string;
    degitLabel: string;
    degitHint: string;
    checkCdn: string;
    checkingCdn: string;
    cdnOk: string;
    cdnFailed: string;
    sriLabel: string;
    tagLabel: string;
    sampleFile: string;
    sampleFolder: string;
    tabCdn: string;
    tabDownload: string;
    tabCli: string;
    typeFile: string;
    typeFolder: string;
    typeRepo: string;
    cnFriendlyBadge: string;
    prefixOnlyBadge: string;
    fastestBadge: string;
    folderCdnNotice: string;
    testAllCdns: string;
    testingCdns: string;
    curlLabel: string;
    curlHint: string;
    cloneLabel: string;
    cloneHint: string;
    cards: {
      rawTitle: string;
      rawDescBeforeCode: string;
      rawDescAfterCode: string;
      archiveTitle: string;
      archiveDesc: string;
      needZipTitle: string;
      needZipPrefix: string;
      needZipLink: string;
      needZipSuffix: string;
    };
  };
  guidesIndex: {
    seoTitle: string;
    seoDescription: string;
    seoKeywords: string;
    eyebrow: string;
    h1: string;
    subtitle: string;
    readGuide: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  guideDetail: {
    updatedLabel: string;
    faqTitle: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaPrimary: string;
    ctaSecondary: string;
    moreGuides: string;
  };
}

export const SUBPAGE_COPY: Record<Locale, SubpageCopy> = {
  en: {
    nav: {
      downloader: 'Downloader',
      guides: 'Guides',
      urlConverter: 'Tools',
      allGuides: 'All Guides',
      home: 'DownGit Home',
      moreTools: 'More forthink tools',
      languageLabel: 'Switch language'
    },
    converter: {
      seoTitle: 'GitHub Link Tools — Raw URL, jsDelivr CDN, SRI, Archive ZIP & CLI Commands',
      seoDescription:
        'Convert any GitHub file, folder, or repository URL into a Raw GitHub link, jsDelivr CDN URL with live SRI hash, DownGit direct download link, Archive ZIP, or git sparse-checkout / degit command.',
      seoKeywords:
        'GitHub link tools, GitHub to raw URL, GitHub to jsDelivr CDN, GitHub SRI generator, git sparse-checkout generator, DownGit tools',
      h1: 'GitHub Link Tools',
      subtitleBeforeCode:
        'Instantly transform any GitHub file or folder link into a Raw URL, jsDelivr CDN link, DownGit ZIP download URL, Archive ZIP, or ',
      subtitleAfterCode: ' command—100% client-side with zero API calls.',
      inputLabel: 'Paste any GitHub repository, folder, or file URL',
      clearInput: 'Clear input',
      invalidUrl: 'Please enter a valid github.com repository, folder (/tree/...), or file (/blob/...) URL.',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
      downgitLabel: 'DownGit Direct Download Link',
      downgitHint: 'Shareable link that opens this folder or file in DownGit to download a clean ZIP snapshot (no .git history).',
      rawLabel: 'Raw GitHub URL',
      rawHintBlob: 'Direct raw file content from GitHub CDN.',
      rawHintTree: 'Direct raw URL prefix (best used for individual file paths).',
      jsdelivrLabel: 'jsDelivr CDN URL',
      jsdelivrHint: 'Fast global CDN URL for static assets (JS, CSS, SVG, JSON, images).',
      archiveLabel: 'GitHub Repository Archive ZIP',
      archiveHintPrefix: 'Downloads the latest snapshot of ',
      archiveHintSuffix: ' as a ZIP from GitHub (entire repo tree at that ref, no .git history).',
      sparseLabel: 'git sparse-checkout Command',
      sparseHint: 'Shallow clone (--depth 1): fetches only the latest snapshot of this path (not full history) while keeping .git for future git pull.',
      degitLabel: 'npx degit Command',
      degitHint: 'Download a clean directory snapshot without a .git folder or commit history.',
      checkCdn: 'Check CDN & SRI',
      checkingCdn: 'Checking...',
      cdnOk: 'Reachable',
      cdnFailed: 'Unreachable',
      sriLabel: 'SRI Hash (SHA-384)',
      tagLabel: 'HTML Tag with SRI',
      sampleFile: 'Sample file',
      sampleFolder: 'Sample folder',
      tabCdn: 'CDN & Raw',
      tabDownload: 'Download & ZIP',
      tabCli: 'CLI Commands',
      typeFile: 'File',
      typeFolder: 'Folder',
      typeRepo: 'Repository',
      cnFriendlyBadge: 'CN-friendly',
      prefixOnlyBadge: 'Prefix only',
      fastestBadge: 'Fastest',
      folderCdnNotice:
        'GitHub folder links return 404 on Raw and CDN endpoints. Only use these URLs as base prefixes by appending /<filename>—or switch to Download & ZIP / CLI Commands.',
      testAllCdns: 'Test All & SRI',
      testingCdns: 'Testing mirrors...',
      curlLabel: 'curl Download Command',
      curlHint: 'Download this single raw file directly to the current directory (-fsSLO).',
      cloneLabel: 'git clone (Shallow)',
      cloneHint: 'Clone the latest commit of this repository without full Git history.',
      cards: {
        rawTitle: 'Raw vs jsDelivr CDN',
        rawDescBeforeCode: 'GitHub Raw links serve files with ',
        rawDescAfterCode:
          ' headers, while jsDelivr serves proper MIME types and global edge caching—ideal for scripts, stylesheets, and SVGs.',
        archiveTitle: 'DownGit vs Archive ZIP',
        archiveDesc:
          'GitHub Archive always downloads the entire repository. Use a DownGit link when you only want a specific subfolder or single file.',
        needZipTitle: 'Need the ZIP now?',
        needZipPrefix: 'Head back to the ',
        needZipLink: 'DownGit Downloader',
        needZipSuffix: ' to preview files and package any GitHub folder directly in your browser.'
      }
    },
    guidesIndex: {
      seoTitle: 'DownGit Guides — GitHub Folder Download Workflows & Tips',
      seoDescription:
        'Practical developer guides for downloading GitHub folders as ZIP without cloning, handling private repositories, fixing 403 API rate limits, and creating shareable links.',
      seoKeywords:
        'github folder download guide, downgit tutorial, git sparse-checkout vs downgit, github api rate limit 403, private github folder download',
      eyebrow: 'Guides & Workflows',
      h1: 'GitHub Folder Download Guides',
      subtitle:
        'Focused, practical references on downloading single GitHub directories, choosing between browser tools and Git CLI commands, accessing private repos safely, and troubleshooting API quotas.',
      readGuide: 'Read guide →',
      ctaTitle: 'Ready to download a GitHub folder?',
      ctaDesc:
        'Paste any GitHub folder or file URL to download a ZIP locally in your browser, or convert URLs to Raw, jsDelivr, and sparse-checkout commands.',
      ctaPrimary: 'Open DownGit',
      ctaSecondary: 'URL Converter'
    },
    guideDetail: {
      updatedLabel: 'Updated',
      faqTitle: 'Frequently Asked Questions',
      ctaTitle: 'Try it directly in DownGit',
      ctaDesc: 'Download any public or private GitHub folder as a ZIP right in your browser.',
      ctaPrimary: 'Open Downloader',
      ctaSecondary: 'URL Converter',
      moreGuides: 'More Guides'
    }
  },
  zh: {
    nav: {
      downloader: '下载器',
      guides: '使用指南',
      urlConverter: '工具箱',
      allGuides: '全部指南',
      home: 'DownGit 首页',
      moreTools: '更多 forthink 工具',
      languageLabel: '切换语言'
    },
    converter: {
      seoTitle: 'GitHub 链接工具 — Raw 直链、jsDelivr CDN、SRI 与命令行生成',
      seoDescription:
        '纯前端零 API 调用，一键将任意 GitHub 文件、目录或仓库链接转换为 Raw 直链、jsDelivr CDN（支持实时检测与 SRI 哈希）、DownGit 下载直链、仓库 Archive ZIP 或 sparse-checkout / degit 命令。',
      seoKeywords:
        'GitHub 链接工具, GitHub 转 Raw 链接, GitHub 转 jsDelivr CDN, SRI 哈希生成, git sparse-checkout 命令生成, DownGit',
      h1: 'GitHub 链接工具',
      subtitleBeforeCode:
        '粘贴任意 GitHub 文件、目录或仓库地址，纯本地即时生成 Raw 直链、jsDelivr CDN 链接、DownGit 打包直链、Archive ZIP 与 ',
      subtitleAfterCode: ' 命令，无需调用任何后端或 GitHub API。',
      inputLabel: '粘贴任意 GitHub 仓库、文件夹或文件链接',
      clearInput: '清空输入',
      invalidUrl: '请输入有效的 github.com 仓库、文件夹（/tree/...）或文件（/blob/...）链接。',
      open: '打开',
      copy: '复制',
      copied: '已复制',
      downgitLabel: 'DownGit 打包下载直链',
      downgitHint: '可直接分享给他人，打开后在 DownGit 中下载该目录或文件的干净 ZIP 快照（不含 .git 历史）。',
      rawLabel: 'GitHub Raw 直链',
      rawHintBlob: '直接读取 GitHub 原始文件内容。',
      rawHintTree: 'Raw 路径前缀（适合用于具体文件路径）。',
      jsdelivrLabel: 'jsDelivr CDN 链接',
      jsdelivrHint: '带全球边缘节点缓存与正确 MIME 类型，适合 JS、CSS、SVG、JSON 与图片资源。',
      archiveLabel: 'GitHub 整库 Archive ZIP',
      archiveHintPrefix: '直接从 GitHub 下载 ',
      archiveHintSuffix: ' 分支的最新版全量源码快照（不含 .git 提交历史）。',
      sparseLabel: 'git sparse-checkout 命令',
      sparseHint: '浅克隆（--depth 1）：仅拉取该路径的最新版快照（非完整历史），同时保留轻量 .git 以便后续 git pull。',
      degitLabel: 'npx degit 命令',
      degitHint: '快速拉取该目录的干净快照，不生成 .git 目录也不含提交历史。',
      checkCdn: '检测 CDN 与 SRI',
      checkingCdn: '检测中...',
      cdnOk: '可访问',
      cdnFailed: '无法访问',
      sriLabel: 'SRI 校验值 (SHA-384)',
      tagLabel: '带 SRI 的 HTML 标签',
      sampleFile: '示例文件',
      sampleFolder: '示例目录',
      tabCdn: 'CDN 与直链',
      tabDownload: '打包下载',
      tabCli: 'CLI 命令',
      typeFile: '文件',
      typeFolder: '目录',
      typeRepo: '仓库根目录',
      cnFriendlyBadge: '国内可用',
      prefixOnlyBadge: '仅作前缀',
      fastestBadge: '最快',
      folderCdnNotice:
        'GitHub 目录链接直接访问 Raw 或 CDN 会返回 404。下方地址仅适合作为基础前缀手动拼接 /<文件名>；如需下载目录请切换到「打包下载」或「CLI 命令」。',
      testAllCdns: '全部测速 & SRI',
      testingCdns: '测速中...',
      curlLabel: 'curl 单文件下载命令',
      curlHint: '在终端中将此原始文件直接下载到当前目录（-fsSLO）。',
      cloneLabel: 'git clone 浅克隆',
      cloneHint: '仅克隆最新提交，不包含完整 Git 历史记录。',
      cards: {
        rawTitle: 'Raw 直链 vs jsDelivr CDN',
        rawDescBeforeCode: 'GitHub Raw 返回的响应头为 ',
        rawDescAfterCode: '，浏览器通常不会直接当作脚本或样式执行；jsDelivr 会返回正确的 MIME 类型并提供全球 CDN 加速。',
        archiveTitle: 'DownGit vs 整库 Archive ZIP',
        archiveDesc: 'GitHub 官方 Archive 只能下载整个仓库；只需其中某个子目录或单文件时，用 DownGit 直链更省流量与时间。',
        needZipTitle: '现在就要打包下载？',
        needZipPrefix: '返回 ',
        needZipLink: 'DownGit 下载器',
        needZipSuffix: '，可视化勾选文件树并在浏览器本地直接打包 ZIP。'
      }
    },
    guidesIndex: {
      seoTitle: 'DownGit 使用指南 — GitHub 单目录下载、私有仓库与 API 限流排查',
      seoDescription:
        '面向开发者的实战参考：对比 DownGit、git sparse-checkout 与 degit，详解免克隆下载私有仓库目录、解决 GitHub API 403 限流以及生成可分享直链。',
      seoKeywords:
        'GitHub 单个文件夹下载教程, DownGit 指南, git sparse-checkout 对比, GitHub API 403 限流解决, 私有仓库目录下载',
      eyebrow: '实战指南',
      h1: 'GitHub 目录下载与工作流指南',
      subtitle:
        '聚焦开发者高频场景：如何选型浏览器工具与 Git CLI、安全下载私有仓库子目录、排查 403 API 限流，以及在文档和 README 中嵌入一键下载链接。',
      readGuide: '阅读指南 →',
      ctaTitle: '准备下载 GitHub 目录了吗？',
      ctaDesc: '粘贴任意 GitHub 目录或文件链接即可在浏览器本地打包 ZIP，也可使用链接转换器生成 Raw / CDN / CLI 命令。',
      ctaPrimary: '打开 DownGit',
      ctaSecondary: '链接转换器'
    },
    guideDetail: {
      updatedLabel: '更新于',
      faqTitle: '常见问题',
      ctaTitle: '直接在 DownGit 中体验',
      ctaDesc: '免克隆，在浏览器本地直接将公开或私有 GitHub 目录打包为 ZIP。',
      ctaPrimary: '打开下载器',
      ctaSecondary: '链接转换器',
      moreGuides: '更多指南'
    }
  },
  ja: {
    nav: {
      downloader: 'ダウンローダー',
      guides: 'ガイド',
      urlConverter: 'ツール',
      allGuides: 'すべてのガイド',
      home: 'DownGit ホーム',
      moreTools: 'forthink の他のツール',
      languageLabel: '言語を切り替え'
    },
    converter: {
      seoTitle: 'GitHub リンクツール — Raw URL・jsDelivr CDN・SRI・Archive ZIP・CLI 生成',
      seoDescription:
        'GitHub のファイル・フォルダ・リポジトリ URL を、Raw URL・jsDelivr CDN（疎通確認・SRI 生成対応）・DownGit 直リンク・Archive ZIP・git sparse-checkout / degit コマンドへブラウザ内で即時変換。',
      seoKeywords:
        'GitHub リンクツール, GitHub Raw URL 変換, GitHub jsDelivr CDN, SRI 生成, git sparse-checkout 生成, DownGit',
      h1: 'GitHub リンクツール',
      subtitleBeforeCode:
        'GitHub のファイルやフォルダの URL を貼り付けるだけで、Raw URL・jsDelivr CDN・DownGit ダウンロードリンク・Archive ZIP・',
      subtitleAfterCode: ' コマンドを即座に生成します（完全ローカル処理・API 消費ゼロ）。',
      inputLabel: 'GitHub のリポジトリ・フォルダ・ファイル URL を貼り付け',
      clearInput: '入力をクリア',
      invalidUrl: '有効な github.com のリポジトリ、フォルダ（/tree/...）、またはファイル（/blob/...）URL を入力してください。',
      open: '開く',
      copy: 'コピー',
      copied: 'コピー済み',
      downgitLabel: 'DownGit 直接ダウンロードリンク',
      downgitHint: 'このフォルダやファイルを DownGit で開き、.git 履歴なしのクリーンな ZIP スナップショットとして取得できる共有リンクです。',
      rawLabel: 'GitHub Raw URL',
      rawHintBlob: 'GitHub CDN から生ファイルの内容を直接取得します。',
      rawHintTree: 'Raw URL プレフィックス（個別ファイルパス向け）。',
      jsdelivrLabel: 'jsDelivr CDN URL',
      jsdelivrHint: 'JS・CSS・SVG・JSON・画像などの静的アセットに最適なグローバル CDN リンクです。',
      archiveLabel: 'GitHub リポジトリ Archive ZIP',
      archiveHintPrefix: '',
      archiveHintSuffix: ' ブランチの最新スナップショット（リポジトリ全体、.git 履歴なし）を GitHub から直接 ZIP で取得します。',
      sparseLabel: 'git sparse-checkout コマンド',
      sparseHint: 'シャロークローン（--depth 1）：全履歴ではなく対象パスの最新スナップショットのみを取得し、継続的な git pull が可能です。',
      degitLabel: 'npx degit コマンド',
      degitHint: 'degit を使って .git フォルダやコミット履歴なしのクリーンなスナップショットを取得します。',
      checkCdn: 'CDN と SRI を確認',
      checkingCdn: '確認中...',
      cdnOk: 'アクセス可能',
      cdnFailed: 'アクセス不可',
      sriLabel: 'SRI ハッシュ (SHA-384)',
      tagLabel: 'SRI 付き HTML タグ',
      sampleFile: 'サンプルファイル',
      sampleFolder: 'サンプルフォルダ',
      tabCdn: 'CDN / Raw URL',
      tabDownload: 'ダウンロード / ZIP',
      tabCli: 'CLI コマンド',
      typeFile: 'ファイル',
      typeFolder: 'フォルダ',
      typeRepo: 'リポジトリ',
      cnFriendlyBadge: '中国向け',
      prefixOnlyBadge: 'プレフィックスのみ',
      fastestBadge: '最速',
      folderCdnNotice:
        'フォルダ URL のままでは Raw / CDN に直接アクセスすると 404 になります。末尾に /<ファイル名> を付けてベース URL として使うか、「ダウンロード / ZIP」「CLI コマンド」タブをご利用ください。',
      testAllCdns: '全ミラー計測 & SRI',
      testingCdns: '計測中...',
      curlLabel: 'curl ダウンロードコマンド',
      curlHint: 'ターミナルからこの単一ファイルをカレントディレクトリへ直接保存します（-fsSLO）。',
      cloneLabel: 'git clone (シャロー)',
      cloneHint: '履歴を含めず最新コミットのみを高速クローンします。',
      cards: {
        rawTitle: 'Raw URL と jsDelivr CDN の違い',
        rawDescBeforeCode: 'GitHub Raw は ',
        rawDescAfterCode: ' ヘッダーで配信されますが、jsDelivr は適切な MIME タイプとエッジキャッシュ付きで配信するため、スクリプトや SVG に最適です。',
        archiveTitle: 'DownGit と Archive ZIP の使い分け',
        archiveDesc: 'GitHub の Archive ZIP はリポジトリ全体を取得します。特定フォルダや単一ファイルだけ欲しい場合は DownGit リンクが高速です。',
        needZipTitle: '今すぐ ZIP で取得したいですか？',
        needZipPrefix: '',
        needZipLink: 'DownGit ダウンローダー',
        needZipSuffix: ' に戻れば、ファイルツリーを確認しながらブラウザ内でそのまま ZIP 化できます。'
      }
    },
    guidesIndex: {
      seoTitle: 'DownGit ガイド — GitHub フォルダ単体ダウンロード・Private リポジトリ・API 制限対策',
      seoDescription:
        'GitHub の特定ディレクトリだけを clone せずに取得する方法、Private リポジトリ対応、API 403 レート制限の解消、共有リンク作成を解説する開発者向けガイド。',
      seoKeywords:
        'GitHub フォルダ ダウンロード ガイド, DownGit 使い方, git sparse-checkout 比較, GitHub API 403 制限, Private リポジトリ フォルダ',
      eyebrow: 'ガイド & ワークフロー',
      h1: 'GitHub フォルダ取得ガイド',
      subtitle:
        'モノレポからの部分取得、ブラウザツールと Git CLI の使い分け、Private リポジトリの安全な取得、API レート制限（403）の対処法を実践的にまとめています。',
      readGuide: 'ガイドを読む →',
      ctaTitle: 'GitHub フォルダをすぐダウンロード',
      ctaDesc: 'URL を貼るだけでブラウザ内で ZIP 作成。Raw・jsDelivr・sparse-checkout への一括変換にも対応しています。',
      ctaPrimary: 'DownGit を開く',
      ctaSecondary: 'URL 変換ツール'
    },
    guideDetail: {
      updatedLabel: '更新日',
      faqTitle: 'よくある質問',
      ctaTitle: 'DownGit でそのまま試す',
      ctaDesc: 'Public / Private リポジトリのフォルダをブラウザ内で安全に ZIP ダウンロードできます。',
      ctaPrimary: 'ダウンローダーを開く',
      ctaSecondary: 'URL 変換ツール',
      moreGuides: '関連ガイド'
    }
  },
  pt: {
    nav: {
      downloader: 'Downloader',
      guides: 'Guias',
      urlConverter: 'Ferramentas',
      allGuides: 'Todos os guias',
      home: 'Início do DownGit',
      moreTools: 'Mais ferramentas forthink',
      languageLabel: 'Trocar idioma'
    },
    converter: {
      seoTitle: 'Ferramentas de Link do GitHub — Raw, jsDelivr CDN, SRI, Archive ZIP e CLI',
      seoDescription:
        'Converta qualquer URL de arquivo, pasta ou repositório do GitHub em link Raw, CDN jsDelivr com verificação ao vivo e hash SRI, link direto do DownGit, Archive ZIP ou comandos git sparse-checkout / degit.',
      seoKeywords:
        'ferramentas de link GitHub, GitHub para Raw URL, GitHub para jsDelivr CDN, gerador SRI, git sparse-checkout, DownGit',
      h1: 'Ferramentas de Link do GitHub',
      subtitleBeforeCode:
        'Transforme qualquer link de arquivo ou pasta do GitHub em URL Raw, CDN jsDelivr, link direto do DownGit, Archive ZIP ou comando ',
      subtitleAfterCode: ' — 100% no navegador e sem consumir chamadas de API.',
      inputLabel: 'Cole qualquer URL de repositório, pasta ou arquivo do GitHub',
      clearInput: 'Limpar campo',
      invalidUrl: 'Informe uma URL válida do github.com de repositório, pasta (/tree/...) ou arquivo (/blob/...).',
      open: 'Abrir',
      copy: 'Copiar',
      copied: 'Copiado',
      downgitLabel: 'Link direto do DownGit',
      downgitHint: 'Link compartilhável que abre esta pasta ou arquivo no DownGit para baixar um ZIP limpo (sem histórico .git).',
      rawLabel: 'URL Raw do GitHub',
      rawHintBlob: 'Conteúdo bruto do arquivo direto do CDN do GitHub.',
      rawHintTree: 'Prefixo de URL Raw (ideal para caminhos de arquivos individuais).',
      jsdelivrLabel: 'URL CDN jsDelivr',
      jsdelivrHint: 'CDN global rápido para arquivos estáticos (JS, CSS, SVG, JSON, imagens).',
      archiveLabel: 'Archive ZIP do repositório GitHub',
      archiveHintPrefix: 'Baixa o snapshot mais recente de ',
      archiveHintSuffix: ' em ZIP direto do GitHub (repositório inteiro nessa branch, sem histórico .git).',
      sparseLabel: 'Comando git sparse-checkout',
      sparseHint: 'Clone raso (--depth 1): baixa apenas o snapshot mais recente deste caminho (sem histórico completo), mantendo o .git para futuros git pull.',
      degitLabel: 'Comando npx degit',
      degitHint: 'Baixe um snapshot limpo da subpasta sem pasta .git nem histórico de commits.',
      checkCdn: 'Verificar CDN e SRI',
      checkingCdn: 'Verificando...',
      cdnOk: 'Acessível',
      cdnFailed: 'Inacessível',
      sriLabel: 'Hash SRI (SHA-384)',
      tagLabel: 'Tag HTML com SRI',
      sampleFile: 'Arquivo de exemplo',
      sampleFolder: 'Pasta de exemplo',
      tabCdn: 'CDN e Raw',
      tabDownload: 'Download e ZIP',
      tabCli: 'Comandos CLI',
      typeFile: 'Arquivo',
      typeFolder: 'Pasta',
      typeRepo: 'Repositório',
      cnFriendlyBadge: 'Rota CN',
      prefixOnlyBadge: 'Só prefixo',
      fastestBadge: 'Mais rápido',
      folderCdnNotice:
        'Links de pasta retornam 404 em endpoints Raw e CDN. Use estas URLs apenas como prefixo adicionando /<arquivo> — ou abra as abas Download e ZIP / Comandos CLI.',
      testAllCdns: 'Testar todos & SRI',
      testingCdns: 'Testando...',
      curlLabel: 'Comando curl',
      curlHint: 'Baixa este arquivo diretamente no diretório atual pelo terminal (-fsSLO).',
      cloneLabel: 'git clone (raso)',
      cloneHint: 'Clona apenas o commit mais recente sem o histórico completo.',
      cards: {
        rawTitle: 'Raw vs CDN jsDelivr',
        rawDescBeforeCode: 'Links Raw do GitHub retornam cabeçalho ',
        rawDescAfterCode: ', enquanto o jsDelivr entrega o MIME type correto com cache global — ideal para scripts, estilos e SVGs.',
        archiveTitle: 'DownGit vs Archive ZIP',
        archiveDesc: 'O Archive do GitHub sempre baixa o repositório inteiro. Use o DownGit quando precisar apenas de uma subpasta ou arquivo específico.',
        needZipTitle: 'Precisa do ZIP agora?',
        needZipPrefix: 'Volte para o ',
        needZipLink: 'Downloader do DownGit',
        needZipSuffix: ' para visualizar a árvore de arquivos e gerar o ZIP localmente no navegador.'
      }
    },
    guidesIndex: {
      seoTitle: 'Guias do DownGit — Baixar Pastas do GitHub, Repos Privados e Rate Limit',
      seoDescription:
        'Guias práticos para desenvolvedores: baixar pastas do GitHub sem clonar, acessar repositórios privados com segurança, resolver erro 403 de API e criar links compartilháveis.',
      seoKeywords:
        'baixar pasta github sem clonar, guia downgit, git sparse-checkout vs downgit, erro 403 github api rate limit, baixar pasta repositorio privado',
      eyebrow: 'Guias & Fluxos',
      h1: 'Guias para baixar pastas do GitHub',
      subtitle:
        'Referências diretas ao ponto sobre como baixar subdiretórios do GitHub, escolher entre navegador e CLI, acessar repositórios privados e lidar com limites da API.',
      readGuide: 'Ler guia →',
      ctaTitle: 'Pronto para baixar uma pasta do GitHub?',
      ctaDesc: 'Cole o link da pasta ou arquivo para gerar o ZIP localmente no navegador, ou converta URLs para Raw, jsDelivr e sparse-checkout.',
      ctaPrimary: 'Abrir DownGit',
      ctaSecondary: 'Conversor de URL'
    },
    guideDetail: {
      updatedLabel: 'Atualizado em',
      faqTitle: 'Perguntas frequentes',
      ctaTitle: 'Teste direto no DownGit',
      ctaDesc: 'Baixe qualquer pasta pública ou privada do GitHub em ZIP direto no seu navegador.',
      ctaPrimary: 'Abrir Downloader',
      ctaSecondary: 'Conversor de URL',
      moreGuides: 'Mais guias'
    }
  },
  es: {
    nav: {
      downloader: 'Descargador',
      guides: 'Guías',
      urlConverter: 'Herramientas',
      allGuides: 'Todas las guías',
      home: 'Inicio de DownGit',
      moreTools: 'Más herramientas forthink',
      languageLabel: 'Cambiar idioma'
    },
    converter: {
      seoTitle: 'Herramientas de Enlaces GitHub — Raw, jsDelivr CDN, SRI, Archive ZIP y CLI',
      seoDescription:
        'Convierte cualquier enlace de archivo, carpeta o repositorio de GitHub en URL Raw, jsDelivr CDN con comprobación en vivo y hash SRI, enlace directo de DownGit, Archive ZIP o comandos git sparse-checkout / degit.',
      seoKeywords:
        'herramientas enlaces GitHub, GitHub a Raw URL, GitHub a jsDelivr CDN, generador SRI, git sparse-checkout, DownGit',
      h1: 'Herramientas de Enlaces GitHub',
      subtitleBeforeCode:
        'Transforma al instante cualquier enlace de GitHub en URL Raw, enlace jsDelivr CDN, descarga ZIP de DownGit, Archive ZIP o comando ',
      subtitleAfterCode: ' — 100% en tu navegador y sin llamadas a la API.',
      inputLabel: 'Pega cualquier URL de repositorio, carpeta o archivo de GitHub',
      clearInput: 'Limpiar',
      invalidUrl: 'Introduce una URL válida de github.com de repositorio, carpeta (/tree/...) o archivo (/blob/...).',
      open: 'Abrir',
      copy: 'Copiar',
      copied: 'Copiado',
      downgitLabel: 'Enlace directo de DownGit',
      downgitHint: 'Enlace compartible que abre esta carpeta o archivo en DownGit para descargar un ZIP limpio (sin historial .git).',
      rawLabel: 'URL Raw de GitHub',
      rawHintBlob: 'Contenido sin procesar del archivo desde el CDN de GitHub.',
      rawHintTree: 'Prefijo de URL Raw (recomendado para rutas de archivos individuales).',
      jsdelivrLabel: 'URL CDN de jsDelivr',
      jsdelivrHint: 'CDN global rápido para recursos estáticos (JS, CSS, SVG, JSON, imágenes).',
      archiveLabel: 'Archive ZIP del repositorio',
      archiveHintPrefix: 'Descarga la última instantánea de ',
      archiveHintSuffix: ' en ZIP desde GitHub (todo el repositorio en esa rama, sin historial .git).',
      sparseLabel: 'Comando git sparse-checkout',
      sparseHint: 'Clon superficial (--depth 1): descarga solo la última instantánea de esta ruta (sin historial completo) conservando .git para futuros git pull.',
      degitLabel: 'Comando npx degit',
      degitHint: 'Descarga una instantánea limpia de la subcarpeta sin carpeta .git ni historial de commits.',
      checkCdn: 'Comprobar CDN y SRI',
      checkingCdn: 'Comprobando...',
      cdnOk: 'Accesible',
      cdnFailed: 'No accesible',
      sriLabel: 'Hash SRI (SHA-384)',
      tagLabel: 'Etiqueta HTML con SRI',
      sampleFile: 'Archivo de ejemplo',
      sampleFolder: 'Carpeta de ejemplo',
      tabCdn: 'CDN y Raw',
      tabDownload: 'Descarga y ZIP',
      tabCli: 'Comandos CLI',
      typeFile: 'Archivo',
      typeFolder: 'Carpeta',
      typeRepo: 'Repositorio',
      cnFriendlyBadge: 'Ruta CN',
      prefixOnlyBadge: 'Solo prefijo',
      fastestBadge: 'Más rápido',
      folderCdnNotice:
        'Los enlaces de carpeta devuelven 404 en Raw y CDN. Úsalos solo como prefijo base añadiendo /<archivo>, o cambia a las pestañas Descarga y ZIP / Comandos CLI.',
      testAllCdns: 'Probar todos y SRI',
      testingCdns: 'Probando...',
      curlLabel: 'Comando curl',
      curlHint: 'Descarga este archivo directamente en el directorio actual desde la terminal (-fsSLO).',
      cloneLabel: 'git clone superficial',
      cloneHint: 'Clona solo el último commit sin todo el historial de Git.',
      cards: {
        rawTitle: 'Raw vs jsDelivr CDN',
        rawDescBeforeCode: 'GitHub Raw sirve los archivos con cabecera ',
        rawDescAfterCode: ', mientras que jsDelivr envía el tipo MIME correcto con caché global: ideal para scripts, hojas de estilo y SVG.',
        archiveTitle: 'DownGit vs Archive ZIP',
        archiveDesc: 'El Archive de GitHub siempre descarga todo el repositorio. Usa un enlace de DownGit cuando solo necesites una subcarpeta o archivo.',
        needZipTitle: '¿Necesitas el ZIP ahora?',
        needZipPrefix: 'Vuelve al ',
        needZipLink: 'descargador de DownGit',
        needZipSuffix: ' para explorar el árbol de archivos y empaquetar cualquier carpeta en tu navegador.'
      }
    },
    guidesIndex: {
      seoTitle: 'Guías de DownGit — Descargar carpetas de GitHub, repos privados y límite API',
      seoDescription:
        'Guías prácticas para desarrolladores: descargar una carpeta de GitHub sin clonar, acceder a repositorios privados, solucionar errores 403 de la API y crear enlaces directos.',
      seoKeywords:
        'descargar carpeta github sin clonar, guia downgit, git sparse-checkout vs downgit, error 403 github api rate limit, descargar carpeta repo privado',
      eyebrow: 'Guías y flujos',
      h1: 'Guías para descargar carpetas de GitHub',
      subtitle:
        'Referencias prácticas para descargar subdirectorios concretos de GitHub, elegir entre navegador o Git CLI, trabajar con repos privados y evitar límites 403 de la API.',
      readGuide: 'Leer guía →',
      ctaTitle: '¿Listo para descargar una carpeta de GitHub?',
      ctaDesc: 'Pega cualquier enlace de carpeta o archivo para generar un ZIP local en tu navegador, o convierte enlaces a Raw, jsDelivr y sparse-checkout.',
      ctaPrimary: 'Abrir DownGit',
      ctaSecondary: 'Conversor de URL'
    },
    guideDetail: {
      updatedLabel: 'Actualizado el',
      faqTitle: 'Preguntas frecuentes',
      ctaTitle: 'Pruébalo directamente en DownGit',
      ctaDesc: 'Descarga cualquier carpeta pública o privada de GitHub como ZIP desde tu navegador.',
      ctaPrimary: 'Abrir descargador',
      ctaSecondary: 'Conversor de URL',
      moreGuides: 'Más guías'
    }
  },
  ko: {
    nav: {
      downloader: '다운로더',
      guides: '가이드',
      urlConverter: '도구',
      allGuides: '모든 가이드',
      home: 'DownGit 홈',
      moreTools: 'forthink 도구 더 보기',
      languageLabel: '언어 변경'
    },
    converter: {
      seoTitle: 'GitHub 링크 도구 — Raw URL, jsDelivr CDN, SRI, Archive ZIP 및 CLI 명령어',
      seoDescription:
        'GitHub 파일, 폴더, 리포지토리 URL을 브라우저에서 즉시 Raw 링크, 실시간 확인 및 SRI 해시 지원 jsDelivr CDN, DownGit 다운로드 링크, Archive ZIP, git sparse-checkout / degit 명령어로 변환합니다.',
      seoKeywords:
        'GitHub 링크 도구, GitHub Raw URL 변환, GitHub jsDelivr CDN, SRI 해시 생성, git sparse-checkout 생성기, DownGit',
      h1: 'GitHub 링크 도구',
      subtitleBeforeCode:
        'GitHub 파일이나 폴더 링크를 붙여넣으면 Raw URL, jsDelivr CDN, DownGit ZIP 다운로드 링크, Archive ZIP, ',
      subtitleAfterCode: ' 명령어를 API 호출 없이 브라우저에서 즉시 생성합니다.',
      inputLabel: 'GitHub 리포지토리, 폴더 또는 파일 URL 붙여넣기',
      clearInput: '입력 지우기',
      invalidUrl: '올바른 github.com 리포지토리, 폴더(/tree/...) 또는 파일(/blob/...) URL을 입력해 주세요.',
      open: '열기',
      copy: '복사',
      copied: '복사됨',
      downgitLabel: 'DownGit 바로 다운로드 링크',
      downgitHint: '해당 폴더나 파일을 DownGit에서 열어 .git 기록 없는 깔끔한 ZIP 스냅샷으로 받을 수 있는 공유 링크입니다.',
      rawLabel: 'GitHub Raw URL',
      rawHintBlob: 'GitHub CDN에서 원본 파일 내용을 직접 가져옵니다.',
      rawHintTree: 'Raw URL 접두사(개별 파일 경로에 적합).',
      jsdelivrLabel: 'jsDelivr CDN URL',
      jsdelivrHint: 'JS, CSS, SVG, JSON, 이미지 등 정적 리소스에 최적화된 글로벌 CDN 링크입니다.',
      archiveLabel: 'GitHub 리포지토리 Archive ZIP',
      archiveHintPrefix: '',
      archiveHintSuffix: ' 브랜치의 최신 스냅샷(전체 리포지토리, .git 히스토리 제외)을 GitHub에서 직접 ZIP으로 다운로드합니다.',
      sparseLabel: 'git sparse-checkout 명령어',
      sparseHint: '얕은 복제(--depth 1): 전체 히스토리 대신 해당 경로의 최신 스냅샷만 받으면서 이후 git pull을 위한 .git을 유지합니다.',
      degitLabel: 'npx degit 명령어',
      degitHint: '.git 폴더나 커밋 히스토리 없이 깔끔한 디렉터리 스냅샷만 빠르게 내려받습니다.',
      checkCdn: 'CDN 및 SRI 확인',
      checkingCdn: '확인 중...',
      cdnOk: '접속 가능',
      cdnFailed: '접속 불가',
      sriLabel: 'SRI 해시 (SHA-384)',
      tagLabel: 'SRI 포함 HTML 태그',
      sampleFile: '예제 파일',
      sampleFolder: '예제 폴더',
      tabCdn: 'CDN 및 Raw',
      tabDownload: '다운로드 및 ZIP',
      tabCli: 'CLI 명령어',
      typeFile: '파일',
      typeFolder: '폴더',
      typeRepo: '리포지토리',
      cnFriendlyBadge: '중국 우회 지원',
      prefixOnlyBadge: '접두사 전용',
      fastestBadge: '최고 속도',
      folderCdnNotice:
        '폴더 링크는 Raw 및 CDN 엔드포인트에서 404 오류를 반환합니다. 뒤에 /<파일명>을 붙여 접두사로만 사용하거나 다운로드 및 ZIP / CLI 명령어 탭을 이용하세요.',
      testAllCdns: '전체 테스트 & SRI',
      testingCdns: '테스트 중...',
      curlLabel: 'curl 다운로드 명령어',
      curlHint: '터미널에서 이 단일 파일을 현재 디렉터리로 직접 다운로드합니다 (-fsSLO).',
      cloneLabel: 'git clone (얕은 복제)',
      cloneHint: '전체 Git 기록 없이 최신 커밋만 빠르게 복제합니다.',
      cards: {
        rawTitle: 'Raw URL vs jsDelivr CDN',
        rawDescBeforeCode: 'GitHub Raw는 ',
        rawDescAfterCode: ' 헤더로 제공되는 반면, jsDelivr는 올바른 MIME 타입과 글로벌 엣지 캐싱을 지원해 스크립트나 SVG에 적합합니다.',
        archiveTitle: 'DownGit vs Archive ZIP',
        archiveDesc: 'GitHub 공식 Archive는 항상 전체 리포지토리를 받습니다. 특정 하위 폴더나 단일 파일만 필요할 때는 DownGit 링크가 훨씬 빠릅니다.',
        needZipTitle: '지금 바로 ZIP이 필요하신가요?',
        needZipPrefix: '',
        needZipLink: 'DownGit 다운로더',
        needZipSuffix: '로 돌아가 파일 트리를 미리 보고 브라우저에서 바로 ZIP으로 묶어 보세요.'
      }
    },
    guidesIndex: {
      seoTitle: 'DownGit 가이드 — GitHub 폴더만 다운로드, Private 리포지토리, API 403 해결',
      seoDescription:
        '클론 없이 GitHub 특정 폴더만 ZIP으로 받는 방법, Private 리포지토리 다운로드, GitHub API 403 요청 제한 해결 및 공유 링크 생성 실전 가이드.',
      seoKeywords:
        '깃허브 폴더만 다운로드, DownGit 사용법, git sparse-checkout 비교, GitHub API 403 해결, private 리포지토리 폴더 다운로드',
      eyebrow: '가이드 & 워크플로',
      h1: 'GitHub 폴더 다운로드 가이드',
      subtitle:
        '모노레포에서 필요한 폴더만 내려받는 방법, 브라우저 도구와 Git CLI 선택 기준, Private 리포지토리 안전 접근, API 403 제한 해결법을 정리했습니다.',
      readGuide: '가이드 읽기 →',
      ctaTitle: 'GitHub 폴더를 바로 다운로드해 보세요',
      ctaDesc: '폴더나 파일 URL을 붙여넣어 브라우저에서 바로 ZIP으로 받거나, Raw · jsDelivr · sparse-checkout으로 변환할 수 있습니다.',
      ctaPrimary: 'DownGit 열기',
      ctaSecondary: 'URL 변환기'
    },
    guideDetail: {
      updatedLabel: '업데이트',
      faqTitle: '자주 묻는 질문',
      ctaTitle: 'DownGit에서 바로 사용해 보기',
      ctaDesc: 'Public 및 Private GitHub 폴더를 클론 없이 브라우저에서 바로 ZIP으로 내려받으세요.',
      ctaPrimary: '다운로더 열기',
      ctaSecondary: 'URL 변환기',
      moreGuides: '다른 가이드'
    }
  }
};

export function getSubpageCopy(locale: Locale): SubpageCopy {
  return SUBPAGE_COPY[locale] || SUBPAGE_COPY.en;
}
