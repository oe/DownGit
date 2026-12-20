import type { Guide } from './types';

export const ZH_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit：下载 GitHub 单个文件夹的最佳方案对比',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      '全面对比浏览器工具 DownGit、Git 原生 sparse-checkout 与 CLI 工具 degit，帮你按 Monorepo、私有仓库或免安装场景选出最顺手的 GitHub 单目录下载方式。',
    keywords:
      'DownGit 对比 sparse-checkout, degit 对比 DownGit, GitHub 下载单个文件夹, GitHub 子目录打包 ZIP, 部分克隆',
    category: '方案对比',
    readingTime: '4 分钟阅读',
    updatedAt: '2026-12-19',
    summary:
      '如果只是临时需要某个 GitHub 目录的文件压缩包，DownGit 免安装最快；如果需要保留 Git 提交历史或后续提交代码，用 git sparse-checkout；如果在脚手架脚本里反复拉取模板目录，degit 更合适。',
    sections: [
      {
        heading: '三种主流方案横向对比',
        paragraphs: [
          'GitHub 官方只提供整库下载 ZIP，并没有单独下载某个子目录的按钮。日常开发中，大家通常会在这三种方式之间选择：浏览器本地打包工具 DownGit、Git 2.25+ 原生 sparse-checkout，或基于 Node.js 的 degit。'
        ],
        table: {
          headers: ['对比维度', 'DownGit（浏览器）', 'git sparse-checkout', 'degit（CLI）'],
          rows: [
            ['环境依赖', '零安装，打开浏览器即用', '需要 Git 2.25+ CLI', '需要 Node.js / npx'],
            ['保留 .git 历史', '否（纯净 ZIP 文件）', '是（支持完整或浅克隆）', '否（纯净副本）'],
            ['私有仓库支持', '支持（可选 GitHub OAuth）', '支持（SSH / PAT）', '部分支持（git 模式）'],
            ['按需勾选文件', '支持（可视化文件树）', '需手写 cone / 匹配规则', '仅支持整目录'],
            ['一键分享直链', '支持（#/home?url=...）', '不支持', '不支持'],
            ['最适用场景', '临时单目录下载、文档分享', 'Monorepo 日常开发提交', 'CLI 模板初始化脚本']
          ]
        }
      },
      {
        heading: '什么时候优先用 DownGit',
        paragraphs: [
          'DownGit 完全运行在浏览器本地：通过一次 GitHub Git Trees API 请求拉取目录结构，支持预览勾选，再由浏览器并发拉取文件并就地压缩为 ZIP，无需任何服务器中转。'
        ],
        bullets: [
          '只需要大型仓库或 Monorepo 里的一个子目录，不想浪费流量和时间整库 clone。',
          '当前电脑没装 Git，或者想在教程、课件、README 里放一个点开就能下载的直链。',
          '希望先看文件大小，剔除不需要的大文件后再打包。',
          '需要临时从私有仓库里取某个目录，直接通过 OAuth 授权即可完成。'
        ]
      },
      {
        heading: '什么时候用 git sparse-checkout',
        paragraphs: [
          '如果你需要查看 git log、后续持续 git pull 上游更新，或者改完代码还要提 PR，使用 Git 原生稀疏检出是最标准的做法。配合 --filter=blob:none 可以避免把无关目录的文件对象也拉下来。'
        ],
        code: {
          label: 'Shell（Git 2.25+）',
          content: `git clone --filter=blob:none --no-checkout --depth 1 <repo-url>
cd <repo-dir>
git sparse-checkout init --cone
git sparse-checkout set path/to/folder
git checkout`
        }
      },
      {
        heading: '什么时候用 degit',
        paragraphs: [
          'degit 会下载仓库的归档包并在本地解压出指定子目录（自动去掉 .git）。如果你的项目本身已经依赖 Node.js，并且需要把拉取模板写进自动化脚本里，degit 很顺手。'
        ],
        code: {
          label: 'Shell（Node.js）',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: 'DownGit 比 git clone 更快吗？',
        a: '在大仓库里只取一个小目录时，通常快得多。DownGit 只会并发拉取目标目录下的文件，不会下载整个仓库的历史提交和其他无关目录。'
      },
      {
        q: '包含几千个文件的超大目录适合用 DownGit 吗？',
        a: '由于 ZIP 是在浏览器内存中生成的，DownGit 最适合几百个文件、几十 MB 以内的目录。如果是数 GB 的大目录或大量二进制资产，建议直接用 git sparse-checkout。'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: '免克隆下载 GitHub 私有仓库（Private Repo）单个文件夹教程',
    shortTitle: '下载私有仓库子目录',
    description:
      '手把手教你通过可选 GitHub OAuth 在浏览器本地直接下载私有仓库的单个文件夹或文件，令牌与源码全程不经过第三方服务器。',
    keywords:
      'GitHub 私有仓库下载文件夹, Private Repo 单目录 ZIP, DownGit 私有仓库授权, GitHub OAuth 本地下载',
    category: '私有仓库',
    readingTime: '3 分钟阅读',
    updatedAt: '2026-12-19',
    summary:
      '在 DownGit 中下载私有仓库目录只需三步：右上角完成 GitHub OAuth 授权（勾选 repo 权限）、粘贴私有目录链接、点击下载 ZIP。OAuth Token 与源码文件全程仅保存在你本地浏览器中。',
    sections: [
      {
        heading: '为什么未登录时下载私有仓库会提示 404',
        paragraphs: [
          '为了防止外部探测私有仓库是否存在，GitHub 对未携带有效令牌的私有仓库请求统一返回 HTTP 404（而非 403）。因此，任何前端工具都需要有效的 GitHub 访问令牌才能读取私有目录树与文件内容。'
        ]
      },
      {
        heading: '操作步骤：用 DownGit 下载私有目录',
        bullets: [
          '打开 DownGit，点击右上角的 GitHub 授权入口并选择包含私有仓库读取权限（repo）的登录模式。',
          '在 GitHub 完成 OAuth 授权，令牌仅保存在当前浏览器的 localStorage 中，不入库、不留存服务端。',
          '从 GitHub 复制私有目录地址（例如 /tree/<branch>/<folder>）并粘贴到输入框。',
          '可选：点击「预览文件」查看目录树与体积，只勾选你需要的文件。',
          '点击「下载 ZIP」，浏览器直接向 GitHub API 拉取文件并在本地打包保存。'
        ]
      },
      {
        heading: '隐私与安全机制说明',
        paragraphs: [
          'DownGit 采用纯本地优先架构：所有请求直接从你的浏览器发往 api.github.com，ZIP 压缩在浏览器内存中完成，仓库源码不会经过 DownGit 服务器。'
        ],
        bullets: [
          '本地存储：Token 仅存于浏览器 localStorage，随时可点「退出登录」一键清除。',
          '企业组织 SAML SSO：如果公司 GitHub 组织开启了 SAML SSO，需要在 GitHub 的 Settings > Applications 中为该组织单独批准授权。',
          '随时撤销：你也可以随时在 GitHub 账号的 Authorized OAuth Apps 页面撤销 DownGit 权限。'
        ]
      }
    ],
    faqs: [
      {
        q: '已经登录 GitHub，为什么私有仓库还是报 404？',
        a: '常见原因有两个：一是授权时只选了公开仓库模式（未勾选 repo 权限）；二是该仓库属于开启了 SAML SSO 的企业组织，需要在 GitHub 授权设置里为对应组织点击 Authorize。'
      },
      {
        q: 'DownGit 会上传或记录我的私有代码吗？',
        a: '不会。文件请求全部直连 GitHub 官方接口并在你的浏览器本地完成打包。'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: '解决下载 GitHub 文件夹时遇到的 API 403 限流（Rate Limit）问题',
    shortTitle: '解决 GitHub API 403 限流',
    description:
      '解释 GitHub 匿名 60 次/小时的 IP 限流机制，以及如何通过 OAuth 一键将配额提升至 5,000 次/小时并避开公司/VPN 共享 IP 干扰。',
    keywords:
      'GitHub API rate limit 403 解决, DownGit 限流, GitHub 60 次每小时限制, 提升 GitHub API 配额 5000',
    category: '故障排查',
    readingTime: '3 分钟阅读',
    updatedAt: '2026-12-19',
    summary:
      '未登录状态下，GitHub REST API 按出口 IP 限制为每小时 60 次，在公司内网、校园网或公共 VPN 下非常容易被他人用光。登录 GitHub OAuth 后，配额立即提升至你账号独享的 5,000 次/小时。',
    sections: [
      {
        heading: '匿名模式与登录模式的配额差异',
        table: {
          headers: ['访问模式', '每小时配额', '计费维度', '共享 IP 影响'],
          rows: [
            ['匿名（未登录）', '60 次 / 小时', '按出口 IP', '与同一 VPN / 办公网 NAT 下所有用户共享'],
            ['GitHub OAuth 登录', '5,000 次 / 小时', '按个人账号', '账号独享，完全不受共享 IP 影响']
          ]
        }
      },
      {
        heading: '为什么还没下载配额就被占用了，或刷新时数字忽高忽低（如 42 变 53）？',
        paragraphs: [
          '匿名限额由 GitHub 严格按请求的出口公网 IP 独立计数，因此在未登录状态下经常会出现两个看似奇怪的现象：还没开始下载就已经用掉了一部分，或者连续刷新页面时剩余次数反而变大（例如从 42 跳到 53）。'
        ],
        bullets: [
          '共享代理 / VPN 或办公网 NAT：同一出口 IP 下的其他用户和设备会共用这 60 次/小时的额度。',
          '多出口 IP 轮换 / 负载均衡：许多代理节点或网关背后有多个出口 IP，前一次请求走了 IP A（剩余 42），下一次走了 IP B（剩余 53），数字就会来回跳动。',
          'IPv4 / IPv6 双栈切换：如果当前网络同时支持 IPv4 和 IPv6，浏览器访问 api.github.com 时可能交替使用两者，而 GitHub 会分别计数。',
          '登录后立刻稳定：点击右上角授权连接 GitHub 后，配额切换为按个人账号统一计数（5,000 次/小时），不再受出口 IP 切换影响。'
        ]
      },
      {
        heading: 'DownGit 如何尽可能帮你省配额',
        paragraphs: [
          '常规的递归目录下载方式会对每个子文件夹逐层调用 Contents API，下载一个稍深的目录就能消耗几十次配额。DownGit 通过两项核心优化大幅节省配额：'
        ],
        bullets: [
          '单次 Git Trees API 查询：无论嵌套多少层子目录，只需 1 次 API 请求即可拿到完整文件树。',
          '公开仓库走 Raw 直连：公开仓库的文件内容直接从 raw.githubusercontent.com 拉取，不消耗 REST API 配额。',
          '实时配额指示器：鼠标悬停在顶部 GitHub 按钮上，即可看到当前剩余配额与重置倒计时。'
        ]
      },
      {
        heading: '遇到 403 限流时的最快解法',
        bullets: [
          '最直接：点击右上角登录 GitHub（仅公开仓库权限即可），立刻切换为 5,000 次/小时。',
          '如果不想登录：切换一个不拥挤的网络出口，或根据配额卡片上的倒计时稍等重置。',
          '针对超大 Monorepo：优先用「预览文件」精准定位子目录，避免从仓库根目录全量扫描。'
        ]
      }
    ],
    faqs: [
      {
        q: '为什么我今天第一次用就提示 403 限流了？',
        a: '如果你正在使用共享 VPN、公司统一出口或高校校园网，GitHub 会把同一个 IP 下的所有匿名请求合并计入 60 次/小时上限。登录自己的 GitHub 账号即可立刻恢复 5,000 次/小时独立配额。'
      },
      {
        q: '下载 100 个公开文件会消耗 100 次 API 配额吗？',
        a: '不会。公开仓库只消耗 1～2 次 API 来解析分支和目录树，具体文件全部走 raw.githubusercontent.com 并发拉取，不占 REST API 配额。'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: '如何为任意 GitHub 文件夹生成一键分享的直链',
    shortTitle: '生成可分享目录直链',
    description:
      '详解 DownGit 的无状态直链参数规范（#/home?url=...），方便在 README、技术博客和课程文档中分享单个 GitHub 目录下载入口。',
    keywords:
      'GitHub 文件夹下载直链, DownGit 分享链接参数, README 文件夹下载按钮, rootDirectory 参数说明',
    category: '工作流',
    readingTime: '3 分钟阅读',
    updatedAt: '2026-12-19',
    summary:
      'DownGit 支持无状态 Hash 直链（#/home?url=...），可直接嵌入 README、教程或文档。他人打开链接后不会静默自动下载，而是先看到清晰的目标仓库确认提示，兼顾便利与安全。',
    sections: [
      {
        heading: '直链参数速查表',
        paragraphs: [
          '所有可分享直链均采用无状态 Hash 路由格式，与全网已发布的 DownGit 链接 100% 兼容：'
        ],
        code: {
          label: '链接格式',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['参数名', '是否必填', '作用说明'],
          rows: [
            ['url', '必填', '经过 URL 编码的 GitHub 目录、文件或仓库地址。'],
            ['fileName', '可选', '自定义下载的 .zip 文件名（不含 .zip 后缀）。'],
            ['rootDirectory', '可选', 'true（默认，保留外层目录）、false（文件平铺在 ZIP 根目录）或自定义顶层目录名。']
          ]
        }
      },
      {
        heading: '为什么打开分享链接时不会自动开始下载',
        paragraphs: [
          '当用户点击他人发来的 DownGit 链接时，DownGit 刻意不触发静默自动下载，而是先在页面醒目展示目标 GitHub 仓库与路径，让接收方确认来源后再主动点击下载或先预览文件。'
        ],
        bullets: [
          '避免陌生链接引发非预期的静默下载，降低安全风险与浏览器误报。',
          '接收方可以先点「预览文件」检查目录里具体有哪些文件与大小。',
          '若压缩包内包含可执行文件或脚本（如 .exe、.dmg、.bat、.ps1 等），还会弹出二次确认提醒。'
        ]
      },
      {
        heading: '最快生成直链的方式',
        paragraphs: [
          '在 DownGit 首页粘贴任意 GitHub 目录或文件链接，按需在「高级选项」里自定义压缩包文件名或根目录结构，然后点击「生成分享链接」即可一键复制。'
        ]
      }
    ],
    faqs: [
      {
        q: '以前文档里贴的 DownGit 链接还能用吗？',
        a: '完全兼容。#/home?url=...&fileName=...&rootDirectory=... 参数格式保持 100% 兼容。'
      },
      {
        q: '怎么防止后续仓库更新导致分享链接内容变化？',
        a: '在 GitHub 上先切换到具体的 Tag 或 Commit SHA（例如 /tree/<tag-or-sha>/<folder>），再把该链接传给 DownGit，这样无论主分支后续如何提交，下载到的始终是固定版本。'
      }
    ]
  }
];
