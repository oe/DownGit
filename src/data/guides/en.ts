import type { Guide } from './types';

export const EN_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit: Best Way to Download a GitHub Folder',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      'Compare browser-based DownGit, Git sparse-checkout, and degit for downloading a single GitHub subdirectory. Learn which method fits monorepos, private repos, and non-Git workflows.',
    keywords:
      'downgit vs sparse-checkout, degit vs downgit, download single github folder, github subdirectory download comparison, partial git clone',
    category: 'Comparison',
    readingTime: '4 min read',
    updatedAt: '2026-12-19',
    summary:
      'If you only need the files from one GitHub folder as a ZIP right now, DownGit is the fastest zero-install option. If you need Git history or plan to commit back, use git sparse-checkout. If you scaffold project templates repeatedly from a CLI, degit is built for that.',
    sections: [
      {
        heading: 'Quick comparison at a glance',
        paragraphs: [
          'GitHub does not offer a built-in button to download a single subdirectory. Developers typically reach for one of three approaches: a browser-based ZIP downloader like DownGit, native git sparse-checkout, or a CLI scaffolding tool like degit.'
        ],
        table: {
          headers: ['Criteria', 'DownGit (Browser)', 'git sparse-checkout', 'degit (CLI)'],
          rows: [
            ['Install required', 'None (runs in browser)', 'Git 2.25+ CLI', 'Node.js / npx'],
            ['Preserves .git history', 'No (clean ZIP files)', 'Yes (full or shallow)', 'No (clean copy)'],
            ['Private repositories', 'Yes (optional OAuth)', 'Yes (SSH / PAT)', 'Partial (git mode)'],
            ['Select specific files', 'Yes (interactive tree)', 'Via cone/pattern rules', 'Whole directory only'],
            ['Shareable 1-click link', 'Yes (#/home?url=...)', 'No', 'No'],
            ['Best for', 'Fast one-off downloads & sharing', 'Active dev in monorepos', 'CLI template scaffolding']
          ]
        }
      },
      {
        heading: 'When to use DownGit',
        paragraphs: [
          'DownGit runs entirely in your browser: it queries the GitHub Git Trees API once, lets you preview and filter files before downloading, and packages the ZIP client-side with zero server relay.'
        ],
        bullets: [
          'You want one folder from a large repository or monorepo without waiting for a full clone.',
          'You are on a machine without Git installed, or sharing a direct download link in docs, courseware, or READMEs.',
          'You want to visually inspect file sizes and pick only specific assets before zipping.',
          'You need to grab a folder from a private repository quickly using your GitHub OAuth session.'
        ]
      },
      {
        heading: 'When to use git sparse-checkout',
        paragraphs: [
          'Use git sparse-checkout when you need Git history, want to pull future upstream updates, or plan to push commits back to the repository. Pairing --filter=blob:none with --sparse avoids downloading blobs outside your target path.'
        ],
        code: {
          label: 'Shell (Git 2.25+)',
          content: `git clone --filter=blob:none --no-checkout --depth 1 <repo-url>
cd <repo-dir>
git sparse-checkout init --cone
git sparse-checkout set path/to/folder
git checkout`
        }
      },
      {
        heading: 'When to use degit',
        paragraphs: [
          'degit downloads a repository archive tarball and extracts a subdirectory locally without .git metadata. It works well in automated setup scripts and starter templates when Node.js is already part of your workflow.'
        ],
        code: {
          label: 'Shell (Node.js)',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: 'Does DownGit download faster than git clone?',
        a: 'For a single small folder inside a large repository, yes. DownGit fetches only the blobs inside that folder concurrently instead of cloning the full repository history and unrelated directories.'
      },
      {
        q: 'Can I use DownGit for very large folders with thousands of files?',
        a: 'DownGit works best for folders up to a few hundred files and tens of megabytes because the ZIP is assembled in browser memory. For multi-gigabyte directories or binary archives, git sparse-checkout is more reliable.'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: 'How to Download a Folder from a Private GitHub Repository Without Cloning',
    shortTitle: 'Download from a private repo',
    description:
      'Step-by-step guide to downloading a single folder or file from a private GitHub repository in your browser using optional GitHub OAuth, while keeping files and tokens local.',
    keywords:
      'download private github folder, private github repo subdirectory zip, downgit private repository, github oauth local download',
    category: 'Private Repos',
    readingTime: '3 min read',
    updatedAt: '2026-12-19',
    summary:
      'To download a folder from a private GitHub repository in DownGit, sign in with GitHub OAuth (repo scope), paste the private folder URL, and download as a ZIP. Both your token and the downloaded files stay strictly inside your browser.',
    sections: [
      {
        heading: 'Why anonymous downloads fail on private repositories',
        paragraphs: [
          'GitHub returns HTTP 404 (Not Found) instead of 403 for unauthenticated requests to private repositories so unauthorized callers cannot probe whether a repository exists. Because of this, any browser tool needs a valid GitHub access token with repository read access to fetch private trees and blobs.'
        ]
      },
      {
        heading: 'Step-by-step: Download a private folder with DownGit',
        bullets: [
          'Open DownGit and click "Sign in with GitHub" in the top-right header.',
          'Approve the OAuth prompt. DownGit stores the resulting token only in your browser localStorage (never on a backend database).',
          'Copy the private folder URL from GitHub (for example, the /tree/<branch>/<folder> URL) and paste it into the DownGit input bar.',
          'Optionally click "Preview & Select Files" to inspect the directory tree and pick only the files you need.',
          'Click "Download ZIP" to fetch the blobs directly from GitHub APIs and package the archive locally in your browser.'
        ]
      },
      {
        heading: 'Security and privacy model',
        paragraphs: [
          'DownGit is local-first: repository files are fetched directly from api.github.com into browser memory and zipped client-side. No repository contents pass through DownGit servers.'
        ],
        bullets: [
          'Token storage: Saved only in your browser localStorage; clicking "Sign out" clears it immediately.',
          'Organization SSO: If your company enforces SAML SSO on a GitHub organization, authorize the OAuth app for that organization in your GitHub Settings > Applications.',
          'Revocation: You can revoke DownGit access at any time from your GitHub account Authorized OAuth Apps settings.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Why does a private repository still return 404 after signing in?',
        a: 'Two common causes: your GitHub account lacks read access to that repository, or the repository belongs to an organization with SAML SSO enabled and the OAuth token has not been SSO-authorized yet.'
      },
      {
        q: 'Does DownGit upload or log my private source code?',
        a: 'No. Every API request goes directly from your browser to GitHub, and ZIP compression runs locally in memory.'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: 'Fixing GitHub API Rate Limit (403) When Downloading Folders',
    shortTitle: 'Fix GitHub API rate limit (403)',
    description:
      'Understand why GitHub returns HTTP 403 rate limit exceeded errors (60 requests/hour anonymous) and how to raise your quota to 5,000 requests/hour instantly.',
    keywords:
      'github api rate limit exceeded 403, downgit rate limit, github 60 requests per hour, increase github api quota 5000',
    category: 'Troubleshooting',
    readingTime: '3 min read',
    updatedAt: '2026-12-19',
    summary:
      'Unauthenticated GitHub API requests are capped at 60 requests per hour per IP address, which is easy to exhaust on shared office Wi-Fi or VPNs. Signing in with GitHub OAuth raises your personal quota to 5,000 requests per hour and keeps it isolated from other users on your network.',
    sections: [
      {
        heading: 'Anonymous vs. authenticated GitHub API limits',
        table: {
          headers: ['Mode', 'Hourly Quota', 'Scope', 'Shared IP Impact'],
          rows: [
            ['Anonymous (signed out)', '60 requests / hour', 'Per IP address', 'Shared with everyone on the same VPN / office NAT'],
            ['Signed in (GitHub OAuth)', '5,000 requests / hour', 'Per GitHub account', 'Isolated to your account; unaffected by shared IPs']
          ]
        }
      },
      {
        heading: 'Why your anonymous quota may already be used or fluctuate on refresh',
        paragraphs: [
          'Because unauthenticated limits are tracked strictly by outbound IP address, you may notice the remaining count is already below 60 before your first download—or even jumps up and down (for example, from 42 to 53) when refreshing the page.'
        ],
        bullets: [
          'Shared VPN, proxy, or office NAT: Other users sharing the same public exit IP consume from the same 60/hour pool.',
          'Rotating proxy / VPN exit IPs: Many proxies load-balance connections across multiple exit IPs, so one refresh hits IP A (42 left) and the next hits IP B (53 left).',
          'IPv4 / IPv6 dual-stack switching: If your network supports both IPv4 and IPv6, your browser may alternate between them, and GitHub tracks each IP separately.',
          'Consistent quota after sign-in: Connecting GitHub OAuth switches tracking to your personal account (5,000/hour), so the remaining count stays accurate and stable.'
        ]
      },
      {
        heading: 'How DownGit minimizes API usage',
        paragraphs: [
          'Typical recursive folder downloaders call the Contents API for every nested subfolder, burning dozens of API calls for a single download. DownGit avoids this with two optimizations:'
        ],
        bullets: [
          'Single-request Git Trees API: Fetches the entire directory listing in 1 API call instead of 1 call per subfolder.',
          'Raw blob downloads for public repos: Public file contents are fetched from raw.githubusercontent.com, which does not count against your REST API quota.',
          'Live quota indicator: Hover over the API quota badge in DownGit to see your exact remaining requests and reset countdown.'
        ]
      },
      {
        heading: 'How to fix a 403 rate limit error right now',
        bullets: [
          'Fastest fix: Click "Sign in with GitHub" in the DownGit header to switch immediately from 60/hr to 5,000/hr.',
          'If you prefer staying signed out: Disconnect from crowded public VPNs or wait for the reset timestamp shown in the quota badge.',
          'For large monorepos: Use "Preview & Select Files" to download only the exact subfolder you need instead of the repository root.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Why did I hit the rate limit on my very first download?',
        a: 'If you are on a corporate network, university Wi-Fi, or shared VPN, GitHub counts the 60 anonymous requests/hour across everyone sharing that outbound IP address. Signing in with GitHub gives you a dedicated 5,000/hour quota.'
      },
      {
        q: 'Does downloading 100 public files use 100 API calls?',
        a: 'No. For public repositories, DownGit uses 1–2 API calls to resolve the branch and file tree, then downloads the files directly from raw.githubusercontent.com without consuming REST API quota.'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: 'How to Create a Direct Download Link for Any GitHub Folder',
    shortTitle: 'Create shareable folder links',
    description:
      'Generate permanent, backward-compatible DownGit URLs to share a specific GitHub folder as a one-click ZIP download in READMEs, tutorials, and documentation.',
    keywords:
      'github folder direct download link, shareable downgit url, readme download folder button, downgit hash parameters',
    category: 'Workflows',
    readingTime: '3 min read',
    updatedAt: '2026-12-19',
    summary:
      'DownGit supports stateless hash URLs (#/home?url=...) that you can embed in documentation, tutorials, or Markdown badges. Recipients see a clear confirmation prompt showing the exact target repository before any ZIP is built.',
    sections: [
      {
        heading: 'URL parameter reference',
        paragraphs: [
          'Every shareable DownGit link uses the hash route format below, preserving 100% compatibility with existing links published across the web:'
        ],
        code: {
          label: 'Link pattern',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['Parameter', 'Required', 'Description'],
          rows: [
            ['url', 'Yes', 'URL-encoded GitHub folder, file, or repository URL.'],
            ['fileName', 'No', 'Custom name for the downloaded .zip file (without .zip extension).'],
            ['rootDirectory', 'No', 'true (default: wraps files in target folder), false (flat ZIP root), or a custom folder name.']
          ]
        }
      },
      {
        heading: 'Why DownGit asks before downloading shared links',
        paragraphs: [
          'When someone opens a shared DownGit link, DownGit intentionally does not trigger an unsolicited background download. Instead, it displays a trust banner identifying the exact GitHub repository and path so recipients can inspect the files first or click Download ZIP intentionally.'
        ],
        bullets: [
          'Prevents drive-by downloads and protects recipients from unfamiliar repositories.',
          'Lets recipients click "Preview & Select Files" to audit the contents before saving anything to disk.',
          'Flags executable or script files (such as .sh, .exe, .bat, .ps1) with an extra confirmation prompt.'
        ]
      },
      {
        heading: 'Fastest way to generate a link',
        paragraphs: [
          'Paste any GitHub folder or file URL on the DownGit homepage, optionally set a custom ZIP filename or root directory under Options, and click "Share Link" to generate a ready-to-copy direct download URL.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Do existing DownGit links still work?',
        a: 'Yes. The #/home?url=...&fileName=...&rootDirectory=... query format remains 100% compatible with existing DownGit URLs.'
      },
      {
        q: 'Can I pin a shareable link to a specific tag or commit?',
        a: 'Yes. Copy the GitHub URL while viewing a tag or commit hash (e.g., /tree/<tag-or-sha>/<folder>) and pass that URL to DownGit so future commits on main do not change what recipients download.'
      }
    ]
  }
];
