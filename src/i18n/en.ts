import type { SiteCopy } from './types';

export const en: SiteCopy = {
  seo: {
    title: 'DownGit — Download Any GitHub Folder or File as ZIP',
    description:
      'Download any GitHub directory, subfolder, or individual file as a ZIP archive directly in your browser. Fast 1-call Git Trees API, interactive file preview, private repo support, and shareable links.',
    keywords:
      'DownGit, download GitHub folder, download single folder from GitHub, GitHub directory download, GitHub ZIP download, download GitHub subfolder, private GitHub folder download',
    howToName: 'How to Download a Single Folder from GitHub as ZIP',
    howToDesc: 'Download any GitHub directory or file directly in your browser using DownGit.',
    featureList: [
      'Download any GitHub folder or single file as ZIP without git clone',
      'Single-request GitHub Git Trees API with automatic fallback',
      'Interactive file tree preview with search and selective file download',
      'Public and private GitHub repository support via local-first OAuth',
      '100% backward-compatible shareable direct download URLs'
    ]
  },
  nav: {
    guides: 'Guides',
    urlConverter: 'URL Converter',
    githubAuth: 'GitHub Auth',
    languageLabel: 'Language'
  },
  hero: {
    h1: 'Download any GitHub folder or file as ZIP',
    subtitle:
      'Paste a GitHub directory or file link to package it directly in your browser—no git clone, no server uploads, and instant shareable download links.'
  },
  workbench: {
    inputAriaLabel: 'GitHub folder or file URL',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: 'Clear URL',
    downloadZip: 'Download ZIP',
    previewFiles: 'Preview Files',
    shareLink: 'Share Link',
    options: 'Options',
    customFilenameLabel: 'Custom ZIP filename (optional)',
    customFilenamePlaceholder: 'e.g. my-icons',
    rootDirLabel: 'Root folder inside ZIP',
    rootDirDefault: 'Default (folder name)',
    rootDirNone: 'None (flatten root)',
    rootDirCustom: 'Custom name',
    rootDirCustomPlaceholder: 'Folder name',
    recent: 'Recent',
    clear: 'Clear',
    cancel: 'Cancel',
    copy: 'Copy',
    copied: 'Copied',
    directDownloadLinkLabel: 'Direct Download Link (compatible with legacy DownGit URLs)',
    resolving: 'Fetching repository tree from GitHub...',
    zipping: 'Compressing ZIP archive locally...',
    downloadingLabel: 'Downloading',
    openOnGitHub: 'Open on GitHub',
    inspectOnGitHub: 'Inspect on GitHub',
    signInWithGitHub: 'Sign in with GitHub',
    downloadAnyway: 'Download anyway',
    rateLimitBanner:
      'GitHub API rate limit reached (60 req/hr anonymous). Connect GitHub Auth to unlock 5,000 req/hr.',
    execWarningPrefix: 'This download contains',
    execWarningSuffix:
      'Only download and run files from GitHub repositories you trust.',
    sharedLinkNotice:
      'Shared link loaded for {repo}. Only download files from repositories you trust—preview files first or click "Download ZIP" to continue.',
    invalidLinkUrl: 'The URL in this link is not a valid GitHub URL.',
    invalidGitHubUrl: 'Please enter a valid GitHub repository, folder, or file URL.',
    invalidPreviewUrl: 'Please enter a valid GitHub folder or file URL to preview.',
    invalidShareUrl: 'Please enter a valid GitHub URL first.',
    emptyDir: 'This directory appears to be empty.',
    repoRootNotice:
      'This is a repository root URL (downloads the full repo via GitHub Archive). Open it on GitHub to pick a specific subfolder, then paste that folder link here.',
    authSuccessNotice:
      'GitHub Auth connected! Higher API rate limits (5,000 req/hr) are now active.',
    signedOutNotice: 'Signed out from GitHub Auth.',
    cancelledNotice: 'Download cancelled.',
    savedPrefix: 'Saved',
    filesWord: 'files',
    fileWord: 'file',
    apiCallWord: 'API call',
    apiCallsWord: 'API calls',
    failedWord: 'failed'
  },
  popover: {
    connected: 'GitHub Connected',
    quotaTitle: 'GitHub API Quota',
    freeTier: 'Free · 60 / hr',
    authedTier: '5,000 / hr',
    remaining: 'Remaining',
    resetsIn: 'Resets in',
    checking: 'Checking live GitHub API quota...',
    authedHintPrefix: 'Authenticated as',
    authedHintSuffix: 'Quota is shared across your GitHub account. Click to manage permissions or sign out.',
    unauthedHint:
      'Anonymous quota (60/hr) is tracked by GitHub per public IP—shared VPNs or office networks may already use part of it.',
    unauthedUpgrade:
      'Connect GitHub to raise it to 5,000/hr (account-only) and unlock private repos.',
    rateLimitGuideLink: 'Why is my quota used? Read the 403 rate limit guide →'
  },
  authModal: {
    title: 'GitHub Auth',
    quotaLabel: 'GitHub API quota',
    left: 'left',
    resetsIn: 'resets in',
    scopeHeading: 'Access Scope',
    publicTitle: 'Public repos only (recommended)',
    publicDesc: 'Raises GitHub API limit from 60 to 5,000 requests/hour with minimal permissions.',
    privateTitle: 'Public and private repos',
    privateDesc: 'Adds repo scope so you can download folders from private repositories.',
    localFirstLead: 'Local-first:',
    localFirstBody:
      "Your GitHub access_token is Base64-encoded and stored only in your browser's localStorage—never stored on any server. You'll return directly to your current link after signing in.",
    signOut: 'Sign out',
    cancel: 'Cancel',
    continueWithGitHub: 'Continue with GitHub',
    closeModal: 'Close modal'
  },
  fileTree: {
    ofWord: 'of',
    filesSelected: 'files selected',
    left: 'left',
    downloadSelected: 'Download Selected',
    filterPlaceholder: 'Filter files by path...',
    selectAll: 'Select all',
    clear: 'Clear',
    noMatchPrefix: 'No files match',
    filesLabel: 'files'
  },
  sections: {
    howToTitle: 'How to download a GitHub folder in 3 steps',
    steps: [
      {
        title: 'Copy the GitHub URL',
        desc: 'Open any folder, file, or repository on GitHub (supports main, master, and branches with /) and copy its link.'
      },
      {
        title: 'Preview or download directly',
        desc: 'Click Download ZIP immediately, or click Preview Files to inspect sizes, search paths, and pick specific files.'
      },
      {
        title: 'Save ZIP or share link',
        desc: 'Files are fetched concurrently and zipped locally in your browser—or generate a reusable link for docs and READMEs.'
      }
    ],
    featuresTitle: 'Built for speed & privacy',
    features: [
      {
        lead: '1-call Git Trees API:',
        desc: 'Resolves entire subdirectories in a single GitHub API request instead of burning quota per folder.'
      },
      {
        lead: 'Concurrent & cancellable:',
        desc: 'Streams 6 files in parallel with live byte progress and one-click cancellation.'
      },
      {
        lead: 'Private repos supported:',
        desc: 'Uses the GitHub Git Blobs API when authenticated with repo scope—zero server relays.'
      }
    ],
    bookmarkletTitle: 'One-click GitHub Bookmarklet',
    bookmarkletDesc:
      "Drag this button to your browser's bookmarks bar. Whenever you're browsing a folder on GitHub, click it to open that folder directly in DownGit.",
    bookmarkletButton: 'DownGit This Folder',
    bookmarkletHint: 'Drag to bookmarks bar',
    guidesCardTitle: 'GitHub Download Guides',
    guidesCardDesc:
      'Compare DownGit vs git sparse-checkout vs degit, fix 60/hr API limits, and download private folders.',
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'How do I download a single folder from GitHub without cloning the whole repository?',
        a: 'Copy the GitHub folder URL from your browser address bar (for example, a /tree/branch/folder link on GitHub), paste it into DownGit, and click Download ZIP. DownGit fetches only that directory via the GitHub API and packages it into a ZIP file directly in your browser.'
      },
      {
        q: 'Why did I hit the GitHub API rate limit, and how do I fix it?',
        a: 'GitHub limits unauthenticated API requests to 60 per hour per IP address. Click GitHub Auth in the top bar to sign in with GitHub (public repos only is enough) and immediately raise your limit to 5,000 requests per hour. Your current download link is preserved automatically.'
      },
      {
        q: 'Can DownGit download folders from private GitHub repositories?',
        a: 'Yes. Open GitHub Auth, select "Public and private repos" (which requests the repo scope), and authorize. DownGit fetches private files securely via the GitHub Git Blobs API directly from your browser without sending files through any third-party server.'
      },
      {
        q: 'How do shareable direct download links and URL parameters work?',
        a: 'DownGit supports shareable hash URLs with url, fileName, and rootDirectory parameters (true, false, or a custom folder name) on the #/home route. All legacy DownGit links continue to work 100% unchanged.'
      },
      {
        q: 'Is DownGit safe and private? Where is my GitHub token stored?',
        a: 'DownGit is local-first. Files are downloaded from GitHub directly into your browser memory and zipped client-side. If you use GitHub Auth, your access token is Base64-encoded and stored solely in your browser localStorage, and can be removed at any time via Sign out.'
      },
      {
        q: 'Can I preview and choose specific files before downloading a GitHub folder?',
        a: 'Yes. Click Preview Files to load the directory tree with file sizes and path search, then check or uncheck individual files or subfolders before clicking Download Selected.'
      }
    ],
    toolsTitle: 'More local-first tools from forthink',
    toolsSubtitle: 'Small focused web tools & browser extensions · Runs in your browser · No account required',
    allTools: 'All 11 apps',
    support: 'Support'
  }
};
