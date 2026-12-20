export interface FaqEntry {
  q: string;
  a: string;
}

export interface StepEntry {
  title: string;
  desc: string;
}

export interface FeatureEntry {
  lead: string;
  desc: string;
}

export interface SiteCopy {
  seo: {
    title: string;
    description: string;
    keywords: string;
    howToName: string;
    howToDesc: string;
    featureList: string[];
  };
  nav: {
    guides: string;
    urlConverter: string;
    githubAuth: string;
    languageLabel: string;
  };
  hero: {
    h1: string;
    subtitle: string;
  };
  workbench: {
    inputAriaLabel: string;
    placeholder: string;
    clearUrl: string;
    downloadZip: string;
    previewFiles: string;
    shareLink: string;
    options: string;
    customFilenameLabel: string;
    customFilenamePlaceholder: string;
    rootDirLabel: string;
    rootDirDefault: string;
    rootDirNone: string;
    rootDirCustom: string;
    rootDirCustomPlaceholder: string;
    recent: string;
    clear: string;
    cancel: string;
    copy: string;
    copied: string;
    directDownloadLinkLabel: string;
    resolving: string;
    zipping: string;
    downloadingLabel: string;
    openOnGitHub: string;
    inspectOnGitHub: string;
    signInWithGitHub: string;
    downloadAnyway: string;
    rateLimitBanner: string;
    execWarningPrefix: string;
    execWarningSuffix: string;
    sharedLinkNotice: string;
    invalidLinkUrl: string;
    invalidGitHubUrl: string;
    invalidPreviewUrl: string;
    invalidShareUrl: string;
    emptyDir: string;
    repoRootNotice: string;
    authSuccessNotice: string;
    signedOutNotice: string;
    cancelledNotice: string;
    savedPrefix: string;
    filesWord: string;
    fileWord: string;
    apiCallWord: string;
    apiCallsWord: string;
    failedWord: string;
  };
  popover: {
    connected: string;
    quotaTitle: string;
    freeTier: string;
    authedTier: string;
    remaining: string;
    resetsIn: string;
    checking: string;
    authedHintPrefix: string;
    authedHintSuffix: string;
    unauthedHint: string;
    unauthedUpgrade: string;
    rateLimitGuideLink: string;
  };
  authModal: {
    title: string;
    quotaLabel: string;
    left: string;
    resetsIn: string;
    scopeHeading: string;
    publicTitle: string;
    publicDesc: string;
    privateTitle: string;
    privateDesc: string;
    localFirstLead: string;
    localFirstBody: string;
    signOut: string;
    cancel: string;
    continueWithGitHub: string;
    closeModal: string;
  };
  fileTree: {
    ofWord: string;
    filesSelected: string;
    left: string;
    downloadSelected: string;
    filterPlaceholder: string;
    selectAll: string;
    clear: string;
    noMatchPrefix: string;
    filesLabel: string;
  };
  sections: {
    howToTitle: string;
    steps: [StepEntry, StepEntry, StepEntry];
    featuresTitle: string;
    features: [FeatureEntry, FeatureEntry, FeatureEntry];
    bookmarkletTitle: string;
    bookmarkletDesc: string;
    bookmarkletButton: string;
    bookmarkletHint: string;
    guidesCardTitle: string;
    guidesCardDesc: string;
    faqTitle: string;
    faqs: FaqEntry[];
    toolsTitle: string;
    toolsSubtitle: string;
    allTools: string;
    support: string;
  };
}

export interface ClientAppCopy {
  nav: Pick<SiteCopy['nav'], 'guides' | 'githubAuth' | 'languageLabel'> & {
    downloader: string;
    linkTools: string;
  };
  toolItems: Array<{
    title: string;
    badge: string;
    pathSuffix: string;
  }>;
  hero: SiteCopy['hero'];
  workbench: SiteCopy['workbench'];
  popover: SiteCopy['popover'];
  authModal: SiteCopy['authModal'];
  fileTree: SiteCopy['fileTree'];
  ui: {
    tryLabel: string;
    dismissSuggestion: string;
    switchToLight: string;
    switchToDark: string;
    switchToSystem: string;
    notConnected: string;
    checking: string;
    authExpired: string;
    authCheckFailed: string;
    networkError: string;
    publicOnly: string;
    publicAndPrivate: string;
  };
}
