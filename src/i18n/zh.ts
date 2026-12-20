import type { SiteCopy } from './types';

export const zh: SiteCopy = {
  seo: {
    title: 'DownGit — 在线下载 GitHub 单个文件夹或文件（打包为 ZIP）',
    description:
      '无需 git clone，粘贴链接即可在浏览器本地打包下载任意 GitHub 子目录、单个文件或私有仓库文件夹。支持单次 Git Trees API 解析、文件树预览勾选与分享直链。',
    keywords:
      'DownGit, GitHub 下载单个文件夹, 下载 GitHub 子目录, GitHub 文件夹打包下载, GitHub 单个文件下载, GitHub 私有仓库文件夹下载, GitHub ZIP 下载',
    howToName: '如何不克隆整个仓库，只下载 GitHub 里的单个文件夹',
    howToDesc: '使用 DownGit 在浏览器中直接打包下载任意 GitHub 目录或单个文件。',
    featureList: [
      '无需 git clone，直接将任意 GitHub 子目录或单文件打包下载为 ZIP',
      '默认采用单次 Git Trees API 请求解析整个目录树，大幅节省配额',
      '支持交互式文件树预览、路径筛选与按需勾选文件下载',
      '通过本地优先 GitHub OAuth 支持公开与私有仓库目录下载',
      '100% 兼容旧版 DownGit 分享下载链接与 URL 参数'
    ]
  },
  nav: {
    guides: '使用指南',
    urlConverter: '链接转换器',
    githubAuth: 'GitHub 授权',
    languageLabel: '切换语言'
  },
  hero: {
    h1: '在线下载任意 GitHub 文件夹或文件',
    subtitle:
      '粘贴 GitHub 目录或文件链接，直接在浏览器本地打包成 ZIP——无需 git clone，不经过第三方服务器，并支持生成一键分享链接。'
  },
  workbench: {
    inputAriaLabel: 'GitHub 文件夹或文件链接',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: '清空链接',
    downloadZip: '下载 ZIP',
    previewFiles: '预览文件',
    shareLink: '生成分享链接',
    options: '高级选项',
    customFilenameLabel: '自定义 ZIP 文件名（可选）',
    customFilenamePlaceholder: '例如：my-icons',
    rootDirLabel: 'ZIP 内根目录结构',
    rootDirDefault: '默认（保留原文件夹名）',
    rootDirNone: '无根目录（平铺文件）',
    rootDirCustom: '自定义目录名',
    rootDirCustomPlaceholder: '输入目录名',
    recent: '最近使用',
    clear: '清空',
    cancel: '取消',
    copy: '复制',
    copied: '已复制',
    directDownloadLinkLabel: '直链下载网址（完全兼容旧版 DownGit 链接格式）',
    resolving: '正在从 GitHub 获取目录树...',
    zipping: '正在浏览器本地压缩打包 ZIP...',
    downloadingLabel: '正在下载',
    openOnGitHub: '在 GitHub 打开',
    inspectOnGitHub: '去 GitHub 核验仓库',
    signInWithGitHub: '登录 GitHub',
    downloadAnyway: '确认仍要下载',
    rateLimitBanner:
      '已触发 GitHub API 匿名限流（60 次/小时）。连接 GitHub 授权即可立即提升至 5,000 次/小时。',
    execWarningPrefix: '本次下载包含',
    execWarningSuffix: '请仅从你信任的 GitHub 仓库下载并运行可执行文件。',
    sharedLinkNotice:
      '已加载来自他人分享的链接（{repo}）。请仅下载可信仓库的内容——建议先点击“预览文件”检查目录，或点击“下载 ZIP”继续。',
    invalidLinkUrl: '该分享链接中的 GitHub 地址无效。',
    invalidGitHubUrl: '请输入有效的 GitHub 仓库、文件夹或文件链接。',
    invalidPreviewUrl: '请输入有效的 GitHub 文件夹或文件链接以预览内容。',
    invalidShareUrl: '请先输入有效的 GitHub 链接。',
    emptyDir: '该目录似乎是空的。',
    repoRootNotice:
      '当前输入的是仓库根目录（将直接通过 GitHub Archive 下载整个仓库）。如需只下单个子目录，请先在 GitHub 打开并复制目标子文件夹链接。',
    authSuccessNotice: 'GitHub 授权成功！5,000 次/小时的高额 API 配额现已生效。',
    signedOutNotice: '已退出 GitHub 授权。',
    cancelledNotice: '下载已取消。',
    savedPrefix: '已保存',
    filesWord: '个文件',
    fileWord: '个文件',
    apiCallWord: '次 API 调用',
    apiCallsWord: '次 API 调用',
    failedWord: '个失败'
  },
  popover: {
    connected: '已连接 GitHub',
    quotaTitle: 'GitHub API 配额',
    freeTier: '匿名 · 60 次/小时',
    authedTier: '5,000 次/小时',
    remaining: '当前剩余',
    resetsIn: '重置倒计时',
    checking: '正在查询实时 API 配额...',
    authedHintPrefix: '当前账号：',
    authedHintSuffix: '配额由该 GitHub 账号全局共享。点击可管理授权范围或退出登录。',
    unauthedHint:
      '匿名限额（60 次/小时）由 GitHub 按公网 IP 统计，共享代理/VPN 或同网络设备也会占用。',
    unauthedUpgrade:
      '连接 GitHub 后可提升至 5,000 次/小时（账号独享），并支持私有仓库。',
    rateLimitGuideLink: '为什么配额会被占用？查看 403 限流排查指南 →'
  },
  authModal: {
    title: 'GitHub 授权',
    quotaLabel: '当前 GitHub API 配额',
    left: '剩余',
    resetsIn: '后重置',
    scopeHeading: '授权范围',
    publicTitle: '仅公开仓库（推荐）',
    publicDesc: '以最小权限将 GitHub API 限额从 60 次/小时提升至 5,000 次/小时。',
    privateTitle: '公开及私有仓库',
    privateDesc: '附加 repo 权限，用于在浏览器本地下载私有仓库中的文件夹。',
    localFirstLead: '本地优先：',
    localFirstBody:
      '你的 GitHub access_token 仅以 Base64 编码保存在当前浏览器的 localStorage 中，绝不会上传或存储在任何服务器。授权完成后将自动跳回当前链接。',
    signOut: '退出登录',
    cancel: '取消',
    continueWithGitHub: '使用 GitHub 继续',
    closeModal: '关闭弹窗'
  },
  fileTree: {
    ofWord: '/',
    filesSelected: '个文件已选',
    left: '剩余',
    downloadSelected: '下载已选文件',
    filterPlaceholder: '按路径筛选文件...',
    selectAll: '全选',
    clear: '取消全选',
    noMatchPrefix: '没有匹配的文件：',
    filesLabel: '个文件'
  },
  sections: {
    howToTitle: '三步下载 GitHub 单个文件夹',
    steps: [
      {
        title: '复制 GitHub 链接',
        desc: '在 GitHub 打开目标文件夹、单文件或仓库（支持 main、master 以及含 / 的分支名），复制浏览器地址栏链接。'
      },
      {
        title: '预览勾选或直接下载',
        desc: '可直接点击“下载 ZIP”，或点击“预览文件”查看体积、按路径搜索并自由勾选需要的文件。'
      },
      {
        title: '本地打包保存或分享',
        desc: '所有文件并发拉取并在浏览器本地打包成 ZIP，也可一键生成适合放在 README 或教程里的直链。'
      }
    ],
    featuresTitle: '更快、更省配额、本地优先',
    features: [
      {
        lead: '单次 Git Trees API 解析：',
        desc: '一次请求拉回整棵子目录树，不再像传统递归那样每个子文件夹都消耗一次 API 额度。'
      },
      {
        lead: '并发下载与随时取消：',
        desc: '6 路并发下载、实时显示字节进度与智能分级压缩，大目录也能随时中断。'
      },
      {
        lead: '原生支持私有仓库：',
        desc: '授予 repo 权限后通过 GitHub Git Blobs API 在浏览器端直连拉取，零服务器中转。'
      }
    ],
    bookmarkletTitle: '一键下载浏览器书签脚本',
    bookmarkletDesc:
      '将下方按钮拖到浏览器书签栏。以后在 GitHub 浏览任意文件夹时点一下它，即可直接跳转 DownGit 准备下载。',
    bookmarkletButton: 'DownGit 当前目录',
    bookmarkletHint: '拖至书签栏',
    guidesCardTitle: 'GitHub 下载专题指南',
    guidesCardDesc:
      '对比 DownGit / git sparse-checkout / degit，解决 60 次限流问题与私有仓库目录下载。',
    faqTitle: '常见问题',
    faqs: [
      {
        q: '如何不克隆整个 GitHub 仓库，只下载里面的某一个文件夹？',
        a: '在 GitHub 打开目标文件夹并复制地址栏 URL（形如 /tree/分支名/路径），粘贴到 DownGit 输入框后点击“下载 ZIP”即可。DownGit 会通过 GitHub API 仅拉取该目录并在浏览器本地打包成 ZIP。'
      },
      {
        q: '为什么会遇到 GitHub API 限流（Rate Limit），如何解决？',
        a: 'GitHub 对未登录 IP 的默认限制是每小时 60 次 API 请求。点击右上角“GitHub 授权”登录（选择“仅公开仓库”即可），限额会立刻提升到每小时 5,000 次，且授权后会自动返回你正在下载的链接。'
      },
      {
        q: 'DownGit 可以下载私有（Private）GitHub 仓库里的文件夹吗？',
        a: '可以。在“GitHub 授权”弹窗中选择“公开及私有仓库”（申请 repo 权限）并授权后，DownGit 会直接在浏览器端通过 GitHub Git Blobs API 安全拉取文件，全程不经过任何第三方服务器。'
      },
      {
        q: '如何生成可分享的一键下载链接？支持哪些 URL 参数？',
        a: '点击“生成分享链接”即可得到兼容旧版的 #/home?url=... 链接，并支持通过 fileName 与 rootDirectory（true / false / 自定义目录名）控制压缩包名称与内部结构。'
      },
      {
        q: 'DownGit 安全吗？我的 GitHub Token 存在哪里？',
        a: 'DownGit 采用纯前端本地优先架构，文件直接从 GitHub 拉取到浏览器内存打包。授权产生的 access_token 仅经 Base64 编码保存在当前浏览器的 localStorage 中，从不上传服务器，可随时点击“退出登录”清除。'
      },
      {
        q: '下载前可以先预览目录结构并只勾选部分文件吗？',
        a: '可以。点击“预览文件”即可加载完整目录树与各文件大小，支持按路径关键词搜索过滤，自由勾选或取消单个文件与子目录后再打包下载。'
      }
    ],
    toolsTitle: '更多来自 forthink 的本地优先工具',
    toolsSubtitle: '专注、轻量的网页工具与浏览器插件 · 本地运行 · 无需注册账号',
    allTools: '查看全部 11 款工具',
    support: '赞助支持'
  }
};
