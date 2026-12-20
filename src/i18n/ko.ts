import type { SiteCopy } from './types';

export const ko: SiteCopy = {
  seo: {
    title: 'DownGit — GitHub 특정 폴더·파일만 ZIP으로 바로 다운로드',
    description:
      'git clone 없이 브라우저에서 GitHub 저장소의 특정 폴더나 단일 파일만 바로 ZIP으로 압축해 다운로드하세요. 1회 Git Trees API 조회, 파일 트리 미리보기, 비공개 저장소 및 공유 링크 지원.',
    keywords:
      'DownGit, 깃허브 폴더 다운로드, GitHub 특정 폴더 다운로드, GitHub 파일 다운로드, GitHub ZIP 다운로드, 비공개 저장소 폴더 다운로드',
    howToName: 'GitHub 전체 저장소 클론 없이 특정 폴더만 ZIP으로 다운로드하는 방법',
    howToDesc: 'DownGit을 사용해 브라우저에서 GitHub 디렉터리나 단일 파일을 바로 다운로드하는 절차입니다.',
    featureList: [
      'git clone 없이 GitHub 특정 폴더나 단일 파일을 ZIP으로 바로 다운로드',
      '단일 요청 Git Trees API로 빠른 디렉터리 조회 및 자동 폴백 지원',
      '파일 크기 확인·경로 검색·선택 다운로드가 가능한 파일 트리 미리보기',
      '로컬 우선 GitHub OAuth로 공개 및 비공개 저장소 다운로드 지원',
      '기존 DownGit 공유 다운로드 링크와 100% 호환'
    ]
  },
  nav: {
    guides: '가이드',
    urlConverter: 'URL 변환기',
    githubAuth: 'GitHub 연동',
    languageLabel: '언어'
  },
  hero: {
    h1: 'GitHub 특정 폴더·파일을 ZIP으로 바로 다운로드',
    subtitle:
      'GitHub 폴더 또는 파일 URL만 붙여넣으면 브라우저에서 바로 ZIP으로 압축합니다. git clone 불필요, 서버 업로드 없음, 공유 링크 즉시 생성.'
  },
  workbench: {
    inputAriaLabel: 'GitHub 폴더 또는 파일 URL',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: 'URL 지우기',
    downloadZip: 'ZIP 다운로드',
    previewFiles: '파일 미리보기',
    shareLink: '공유 링크',
    options: '옵션',
    customFilenameLabel: 'ZIP 파일명 지정 (선택)',
    customFilenamePlaceholder: '예: my-icons',
    rootDirLabel: 'ZIP 내부 최상위 폴더',
    rootDirDefault: '기본값 (폴더 이름 유지)',
    rootDirNone: '없음 (최상위에 바로 압축)',
    rootDirCustom: '직접 지정',
    rootDirCustomPlaceholder: '폴더 이름 입력',
    recent: '최근 기록',
    clear: '지우기',
    cancel: '취소',
    copy: '복사',
    copied: '복사됨',
    directDownloadLinkLabel: '직접 다운로드 링크 (기존 DownGit URL 형식과 100% 호환)',
    resolving: 'GitHub에서 디렉터리 트리를 가져오는 중...',
    zipping: '브라우저에서 ZIP 파일을 압축하는 중...',
    downloadingLabel: '다운로드 중',
    openOnGitHub: 'GitHub에서 열기',
    inspectOnGitHub: 'GitHub에서 저장소 확인',
    signInWithGitHub: 'GitHub로 로그인',
    downloadAnyway: '계속 다운로드',
    rateLimitBanner:
      'GitHub API 비로그인 한도(시간당 60회)에 도달했습니다. GitHub 연동 시 시간당 5,000회로 확대됩니다.',
    execWarningPrefix: '이 다운로드에는',
    execWarningSuffix: '신뢰할 수 있는 GitHub 저장소의 파일만 다운로드하고 실행하세요.',
    sharedLinkNotice:
      '공유 링크({repo})를 불러왔습니다. 신뢰할 수 있는 저장소인지 확인 후 다운로드하세요. "파일 미리보기"로 내용을 먼저 살펴보거나 "ZIP 다운로드"를 눌러 진행할 수 있습니다.',
    invalidLinkUrl: '공유 링크에 포함된 GitHub URL이 올바르지 않습니다.',
    invalidGitHubUrl: '올바른 GitHub 저장소, 폴더 또는 파일 URL을 입력하세요.',
    invalidPreviewUrl: '미리보기할 올바른 GitHub 폴더 또는 파일 URL을 입력하세요.',
    invalidShareUrl: '먼저 올바른 GitHub URL을 입력하세요.',
    emptyDir: '이 디렉터리는 비어 있습니다.',
    repoRootNotice:
      '저장소 루트 URL입니다(GitHub Archive로 전체 저장소를 다운로드합니다). 특정 하위 폴더만 받으려면 GitHub에서 해당 폴더를 열어 링크를 복사해 붙여넣으세요.',
    authSuccessNotice: 'GitHub 연동이 완료되었습니다! 이제 시간당 5,000회 API 한도가 적용됩니다.',
    signedOutNotice: 'GitHub 연동이 해제되었습니다.',
    cancelledNotice: '다운로드가 취소되었습니다.',
    savedPrefix: '저장 완료:',
    filesWord: '개 파일',
    fileWord: '개 파일',
    apiCallWord: 'API 호출',
    apiCallsWord: 'API 호출',
    failedWord: '개 실패'
  },
  popover: {
    connected: 'GitHub 연동됨',
    quotaTitle: 'GitHub API 잔여 한도',
    freeTier: '비로그인 · 60 / 시',
    authedTier: '5,000 / 시',
    remaining: '남은 횟수',
    resetsIn: '초기화까지',
    checking: 'API 한도 확인 중...',
    authedHintPrefix: '연동 계정:',
    authedHintSuffix: '한도는 GitHub 계정 전체에서 공유됩니다. 클릭해 권한을 변경하거나 로그아웃할 수 있습니다.',
    unauthedHint:
      '비로그인 한도(시간당 60회)는 GitHub가 공인 IP 기준으로 집계하므로 공용 VPN·사내망 사용량도 함께 차감됩니다.',
    unauthedUpgrade:
      'GitHub를 연동하면 시간당 5,000회(계정 전용)로 늘어나고 비공개 저장소도 지원합니다.',
    rateLimitGuideLink: '한도가 줄어드는 이유는? 403 제한 가이드 보기 →'
  },
  authModal: {
    title: 'GitHub 연동',
    quotaLabel: 'GitHub API 잔여 한도',
    left: '남음',
    resetsIn: '후 초기화',
    scopeHeading: '접근 권한 범위',
    publicTitle: '공개 저장소만 허용 (권장)',
    publicDesc: '최소 권한으로 GitHub API 한도를 시간당 60회에서 5,000회로 늘립니다.',
    privateTitle: '공개 및 비공개 저장소',
    privateDesc: 'repo 권한을 추가해 비공개 저장소의 폴더도 다운로드할 수 있습니다.',
    localFirstLead: '로컬 우선:',
    localFirstBody:
      'GitHub access_token은 Base64로 인코딩되어 현재 브라우저의 localStorage에만 저장되며, 어떤 서버에도 저장되지 않습니다. 인증 후 원래 보던 링크로 자동 복귀합니다.',
    signOut: '로그아웃',
    cancel: '취소',
    continueWithGitHub: 'GitHub로 계속하기',
    closeModal: '닫기'
  },
  fileTree: {
    ofWord: '/',
    filesSelected: '개 선택됨',
    left: '남음',
    downloadSelected: '선택 파일 다운로드',
    filterPlaceholder: '경로로 파일 필터링...',
    selectAll: '전체 선택',
    clear: '선택 해제',
    noMatchPrefix: '일치하는 파일이 없습니다:',
    filesLabel: '개 파일'
  },
  sections: {
    howToTitle: '3단계로 GitHub 폴더 다운로드하기',
    steps: [
      {
        title: 'GitHub URL 복사',
        desc: 'GitHub에서 원하는 폴더, 파일 또는 저장소를 열고 주소창 링크를 복사합니다(슬래시가 포함된 브랜치명도 지원).'
      },
      {
        title: '미리보기 또는 바로 다운로드',
        desc: '바로 ZIP 다운로드를 누르거나, 파일 미리보기로 용량 확인·경로 검색·원하는 파일만 골라 담을 수 있습니다.'
      },
      {
        title: 'ZIP 저장 또는 공유 링크 생성',
        desc: '브라우저에서 파일을 병렬로 받아 로컬 압축합니다. README나 문서에 넣을 공유 링크도 바로 만들 수 있습니다.'
      }
    ],
    featuresTitle: '빠른 속도, 넉넉한 한도, 철저한 프라이버시',
    features: [
      {
        lead: '1회 Git Trees API 호출:',
        desc: '하위 폴더마다 API를 소모하지 않고 단 한 번의 요청으로 전체 폴더 구조를 가져옵니다.'
      },
      {
        lead: '병렬 다운로드 및 즉시 취소:',
        desc: '6개 파일을 동시에 내려받으며 실시간 용량 진행률 표시와 원클릭 취소를 지원합니다.'
      },
      {
        lead: '비공개 저장소 지원:',
        desc: 'repo 권한 연동 시 서버 중계 없이 브라우저에서 GitHub Git Blobs API로 직접 안전하게 가져옵니다.'
      }
    ],
    bookmarkletTitle: '원클릭 GitHub 북마클릿',
    bookmarkletDesc:
      '아래 버튼을 브라우저 북마크바로 드래그하세요. GitHub에서 폴더를 보다가 클릭하면 DownGit으로 바로 열립니다.',
    bookmarkletButton: '이 폴더 DownGit',
    bookmarkletHint: '북마크바로 드래그',
    guidesCardTitle: 'GitHub 다운로드 가이드',
    guidesCardDesc:
      'DownGit vs git sparse-checkout vs degit 비교, 60회 한도 해결, 비공개 폴더 다운로드 안내.',
    faqTitle: '자주 묻는 질문',
    faqs: [
      {
        q: '전체 저장소를 클론하지 않고 특정 폴더만 다운로드할 수 있나요?',
        a: '네. GitHub에서 원하는 폴더 주소(/tree/브랜치/폴더경로)를 복사해 DownGit에 붙여넣고 "ZIP 다운로드"를 누르면 해당 폴더만 브라우저에서 ZIP으로 묶어 저장해 줍니다.'
      },
      {
        q: 'GitHub API 호출 한도(시간당 60회) 초과 시 어떻게 해결하나요?',
        a: '비로그인 상태에서는 IP당 시간당 60회로 제한됩니다. 우측 상단 "GitHub 연동"에서 공개 저장소 권한으로 로그인하면 즉시 시간당 5,000회로 늘어나며 현재 링크도 유지됩니다.'
      },
      {
        q: '비공개(Private) GitHub 저장소의 폴더도 다운로드할 수 있나요?',
        a: '가능합니다. GitHub 연동에서 "공개 및 비공개 저장소"(repo 권한)를 선택해 인증하면 브라우저에서 GitHub Git Blobs API를 통해 직접 파일을 내려받습니다.'
      },
      {
        q: '공유 링크와 URL 파라미터는 어떻게 사용하나요?',
        a: '#/home?url=... 형식에 fileName과 rootDirectory(true, false 또는 사용자 지정 폴더명) 파라미터를 지원하며 기존 DownGit 링크와 100% 호환됩니다.'
      },
      {
        q: 'DownGit은 안전한가요? GitHub 토큰은 어디에 저장되나요?',
        a: '모든 다운로드와 ZIP 압축은 브라우저 메모리에서 로컬로 처리됩니다. 연동 토큰 역시 Base64로 인코딩되어 내 브라우저 localStorage에만 저장되며 서버로 전송되지 않습니다.'
      },
      {
        q: '다운로드 전에 파일 목록을 보고 필요한 것만 선택할 수 있나요?',
        a: '네. "파일 미리보기"를 클릭하면 파일 트리와 용량이 표시되며, 경로 필터와 체크박스로 원하는 파일만 골라 다운로드할 수 있습니다.'
      }
    ],
    toolsTitle: 'forthink의 다른 로컬 우선 도구들',
    toolsSubtitle: '가볍고 집중된 웹 도구 & 브라우저 확장 · 브라우저에서 바로 실행 · 가입 불필요',
    allTools: '전체 11개 앱 보기',
    support: '후원하기'
  }
};
