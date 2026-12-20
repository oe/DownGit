import type { Guide } from './types';

export const KO_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit: GitHub 특정 폴더만 다운로드하는 최적의 방법 비교',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      '브라우저 기반 DownGit, Git 기본 sparse-checkout, CLI 도구 degit을 비교합니다. 모노레포·Private 리포지토리·Git 미설치 환경별 최적 선택 가이드.',
    keywords:
      'DownGit sparse-checkout 비교, degit DownGit 차이, 깃허브 특정 폴더만 다운로드, GitHub 부분 클론',
    category: '비교',
    readingTime: '약 4분',
    updatedAt: '2026-12-19',
    summary:
      '특정 GitHub 폴더의 파일만 지금 바로 ZIP으로 받고 싶다면 설치가 필요 없는 DownGit이 가장 빠릅니다. Git 히스토리를 유지하거나 커밋할 예정이라면 git sparse-checkout, CLI에서 템플릿을 반복 생성한다면 degit이 적합합니다.',
    sections: [
      {
        heading: '3가지 방식 한눈에 비교',
        paragraphs: [
          'GitHub는 특정 하위 폴더만 ZIP으로 내려받는 기본 버튼을 제공하지 않습니다. 실무에서는 주로 브라우저 도구(DownGit), Git 네이티브 sparse-checkout, Node.js 기반 degit 중 하나를 선택합니다.'
        ],
        table: {
          headers: ['비교 기준', 'DownGit (브라우저)', 'git sparse-checkout', 'degit (CLI)'],
          rows: [
            ['설치 필요 여부', '불필요 (브라우저 실행)', 'Git 2.25+ CLI', 'Node.js / npx'],
            ['.git 히스토리 유지', '아니오 (순수 ZIP)', '예 (전체 또는 shallow)', '아니오 (순수 복사본)'],
            ['Private 리포지토리', '지원 (선택적 OAuth)', '지원 (SSH / PAT)', '부분 지원 (git 모드)'],
            ['개별 파일 선택', '지원 (트리 UI 선택)', 'cone/패턴 규칙 설정', '폴더 단위만 가능'],
            ['공유 가능한 직링크', '지원 (#/home?url=...)', '미지원', '미지원'],
            ['추천 용도', '일회성 빠른 다운로드·공유', '모노레포 실무 개발', 'CLI 템플릿 스캐폴딩']
          ]
        }
      },
      {
        heading: 'DownGit을 쓰면 좋은 경우',
        paragraphs: [
          'DownGit은 브라우저 안에서 동작합니다. GitHub Git Trees API를 단 1회 호출해 구조를 불러오고, 필요한 파일만 골라 로컬 메모리에서 바로 ZIP으로 묶기 때문에 서버 중계가 전혀 없습니다.'
        ],
        bullets: [
          '대형 리포지토리나 모노레포에서 특정 하위 폴더 하나만 빠르게 받고 싶을 때.',
          'Git이 설치되지 않은 PC이거나 README·강의 자료에 원클릭 다운로드 링크를 넣고 싶을 때.',
          '압축 전에 파일 크기와 목록을 미리 확인하고 필요한 리소스만 골라 담고 싶을 때.',
          'Private 리포지토리의 특정 폴더를 GitHub OAuth로 간편하게 받고 싶을 때.'
        ]
      },
      {
        heading: 'git sparse-checkout을 쓰면 좋은 경우',
        paragraphs: [
          '커밋 로그를 보거나 향후 git pull로 최신 변경사항을 계속 받아야 하고, 수정 후 PR까지 올려야 한다면 git sparse-checkout이 정석입니다. --filter=blob:none 옵션을 함께 쓰면 불필요한 blob 다운로드를 막을 수 있습니다.'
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
        heading: 'degit을 쓰면 좋은 경우',
        paragraphs: [
          'degit은 리포지토리 아카이브를 받아 .git 메타데이터 없이 지정한 하위 폴더만 추출합니다. Node.js 기반 자동화 스크립트나 스타터 템플릿 배포에 잘 맞습니다.'
        ],
        code: {
          label: 'Shell (Node.js)',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: 'DownGit이 git clone보다 빠른가요?',
        a: '대형 리포지토리 안의 작은 폴더 하나만 받을 때는 훨씬 빠릅니다. 전체 히스토리와 무관한 디렉터리를 건너뛰고 대상 폴더의 파일만 병렬로 가져오기 때문입니다.'
      },
      {
        q: '파일이 수천 개인 초대형 폴더도 괜찮나요?',
        a: '브라우저 메모리에서 ZIP을 생성하므로 수백 개 파일·수십 MB 수준까지가 가장 쾌적합니다. 수 GB 규모의 대용량 디렉터리는 git sparse-checkout을 권장합니다.'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: '클론 없이 Private GitHub 리포지토리의 특정 폴더만 다운로드하는 방법',
    shortTitle: 'Private 리포지토리 폴더 받기',
    description:
      '선택적 GitHub OAuth를 통해 토큰과 소스코드를 서버에 보내지 않고 브라우저에서 안전하게 Private 리포지토리 폴더를 ZIP으로 내려받는 방법입니다.',
    keywords:
      'Private GitHub 폴더 다운로드, 비공개 리포지토리 ZIP, DownGit Private, GitHub OAuth 로컬 다운로드',
    category: 'Private 리포',
    readingTime: '약 3분',
    updatedAt: '2026-12-19',
    summary:
      'DownGit에서 Private 리포지토리 폴더를 받으려면 우측 상단에서 GitHub OAuth(repo 권한)로 로그인한 뒤 폴더 URL을 붙여넣고 ZIP으로 다운로드하면 됩니다. 토큰과 파일 모두 브라우저 밖으로 나가지 않습니다.',
    sections: [
      {
        heading: '비로그인 상태에서 Private 리포지토리가 404로 나오는 이유',
        paragraphs: [
          'GitHub는 권한 없는 사용자가 비공개 리포지토리 존재 여부를 추측하지 못하도록 미인증 요청에 403 대신 HTTP 404를 반환합니다. 따라서 브라우저 도구로 Private 폴더를 읽으려면 repo 읽기 권한이 있는 액세스 토큰이 필요합니다.'
        ]
      },
      {
        heading: '단계별 사용 방법',
        bullets: [
          'DownGit 우측 상단의 GitHub 인증 버튼을 누르고 Private 리포지토리 접근(repo 권한)으로 로그인합니다.',
          '발급된 OAuth 토큰은 백엔드 DB가 아닌 현재 브라우저의 localStorage에만 저장됩니다.',
          'GitHub에서 Private 폴더 주소(/tree/<branch>/<folder> 등)를 복사해 입력창에 붙여넣습니다.',
          '필요하다면 "파일 미리보기"로 디렉터리 구조와 용량을 확인하고 원하는 파일만 체크합니다.',
          '"ZIP 다운로드"를 누르면 브라우저가 GitHub API에서 파일을 직접 받아 로컬에서 압축합니다.'
        ]
      },
      {
        heading: '보안 및 개인정보 보호 구조',
        paragraphs: [
          'DownGit은 로컬 우선(Local-first) 구조로 동작합니다. 모든 API 요청은 브라우저에서 api.github.com으로 직접 전송되며 ZIP 생성도 클라이언트 메모리에서 완료됩니다.'
        ],
        bullets: [
          '로컬 토큰 저장: localStorage에만 저장되며 로그아웃 시 즉시 삭제됩니다.',
          '조직 SAML SSO: 회사 Organization에 SAML SSO가 설정되어 있다면 GitHub Settings > Applications에서 해당 조직의 SSO 승인을 완료해야 합니다.',
          '언제든 철회 가능: GitHub의 Authorized OAuth Apps 설정에서 언제든지 권한을 해제할 수 있습니다.'
        ]
      }
    ],
    faqs: [
      {
        q: '로그인했는데도 Private 리포지토리가 계속 404로 뜹니다.',
        a: '주로 두 가지 원인입니다. 로그인 시 공개 리포지토리 전용 권한만 선택했거나, SAML SSO가 필수인 Organization 소속 리포지토리에 대해 OAuth 앱 SSO 승인을 아직 하지 않은 경우입니다.'
      },
      {
        q: 'Private 소스코드가 DownGit 서버에 저장되나요?',
        a: '아니요. 파일 요청과 ZIP 압축은 모두 사용자 브라우저 안에서만 이루어집니다.'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: 'GitHub 폴더 다운로드 시 API 403 요청 제한(Rate Limit) 해결 방법',
    shortTitle: 'GitHub API 403 제한 해결',
    description:
      '비로그인 상태의 시간당 60회 IP 제한 원인을 이해하고, GitHub OAuth로 즉시 시간당 5,000회로 늘리는 방법을 안내합니다.',
    keywords:
      'GitHub API rate limit 403 해결, DownGit 요청 제한, 깃허브 60회 제한, API 한도 5000',
    category: '문제 해결',
    readingTime: '약 3분',
    updatedAt: '2026-12-19',
    summary:
      '비로그인 GitHub API 요청은 IP당 시간당 60회로 제한되어 회사 네트워크나 공용 VPN에서는 금방 소진됩니다. GitHub OAuth로 로그인하면 개인 계정 기준 시간당 5,000회로 즉시 확장되며 공용 IP의 영향을 받지 않습니다.',
    sections: [
      {
        heading: '비로그인 vs 로그인 API 할당량 비교',
        table: {
          headers: ['모드', '시간당 한도', '기준 단위', '공용 IP 영향'],
          rows: [
            ['비로그인 (익명)', '시간당 60회', 'IP 주소 기준', '같은 VPN·사내 NAT 사용자와 한도 공유'],
            ['로그인 (GitHub OAuth)', '시간당 5,000회', 'GitHub 계정 기준', '개인 전용 한도로 공용 IP 영향 없음']
          ]
        }
      },
      {
        heading: '다운로드 전부터 한도가 줄어 있거나 새로고침마다 숫자가 바뀌는 이유',
        paragraphs: [
          '비로그인 한도는 GitHub가 외부 공인 IP 주소 단위로 집계하기 때문에, 첫 다운로드 전부터 60 미만으로 표시되거나 새로고침할 때마다 남은 횟수가 오르내릴 수 있습니다(예: 42 → 53).'
        ],
        bullets: [
          '공용 VPN·프록시·사내 NAT: 같은 공인 IP를 공유하는 다른 사용자의 요청도 동일한 시간당 60회 한도에서 차감됩니다.',
          '다중 출구 IP 로테이션: 프록시나 VPN이 여러 출구 IP로 부하 분산할 경우 첫 요청은 IP A(42 남음), 다음 새로고침은 IP B(53 남음)로 나가 숫자가 달라집니다.',
          'IPv4 / IPv6 듀얼스택 전환: 브라우저가 IPv4와 IPv6를 번갈아 사용하면 GitHub가 각각 별도 IP로 집계합니다.',
          '로그인 시 안정화: GitHub OAuth로 연동하면 개인 계정 단위(시간당 5,000회)로 전환되어 IP 변동에 영향을 받지 않습니다.'
        ]
      },
      {
        heading: 'DownGit이 API 호출을 아끼는 방식',
        paragraphs: [
          '일반적인 재귀 조회 방식은 하위 폴더마다 Contents API를 호출해 한 번 다운로드할 때 수십 회를 소모합니다. DownGit은 다음 최적화로 한도를 아낍니다.'
        ],
        bullets: [
          'Git Trees API 단일 호출: 중첩된 하위 폴더가 많아도 단 1회의 API 요청으로 전체 파일 트리를 가져옵니다.',
          'Public 리포 Raw 직접 다운로드: 공개 파일 본문은 raw.githubusercontent.com에서 직접 받아 REST API 한도를 쓰지 않습니다.',
          '실시간 잔여 한도 표시: 상단 GitHub 버튼에 마우스를 올리면 남은 횟수와 초기화 시간을 바로 볼 수 있습니다.'
        ]
      },
      {
        heading: '403 제한 오류를 바로 해결하는 법',
        bullets: [
          '가장 빠른 방법: 상단에서 GitHub로 로그인해 60회/시간에서 5,000회/시간으로 전환하세요.',
          '로그인 없이 쓰려면: 혼잡한 공용 VPN을 끄거나 잔여 한도 배지에 표시된 초기화 시간까지 기다리세요.',
          '대형 모노레포에서는 루트 주소 대신 필요한 하위 폴더 URL을 직접 입력하세요.'
        ]
      }
    ],
    faqs: [
      {
        q: '오늘 처음 썼는데 바로 403 한도 초과가 떴습니다.',
        a: '회사 네트워크, 대학 Wi-Fi, 공용 VPN처럼 여러 사람이 같은 외부 IP를 쓰는 환경에서는 다른 사용자의 익명 요청과 합산되어 60회 한도가 이미 소진되어 있을 수 있습니다.'
      },
      {
        q: '공개 파일 100개를 받으면 API 한도가 100회 줄어드나요?',
        a: '아니요. 공개 리포지토리는 브랜치와 트리 조회에 1~2회만 사용하고, 실제 파일은 raw.githubusercontent.com에서 직접 받아 API 한도를 소비하지 않습니다.'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: 'GitHub 특정 폴더의 원클릭 공유 다운로드 링크 만드는 방법',
    shortTitle: '공유 다운로드 링크 만들기',
    description:
      'README, 블로그, 강의 자료에 바로 넣을 수 있는 100% 하위 호환 DownGit 공유 URL(#/home?url=...) 형식과 안전한 확인 절차를 설명합니다.',
    keywords:
      '깃허브 폴더 직링크, DownGit 공유 링크 만들기, README 폴더 다운로드 버튼, rootDirectory 파라미터',
    category: '워크플로',
    readingTime: '약 3분',
    updatedAt: '2026-12-19',
    summary:
      'DownGit은 문서나 README에 바로 삽입할 수 있는 무상태 해시 URL(#/home?url=...)을 지원합니다. 공유 링크를 열면 자동 다운로드 대신 대상 리포지토리 확인 배너가 먼저 표시되어 안전합니다.',
    sections: [
      {
        heading: 'URL 파라미터 안내',
        paragraphs: [
          '모든 공유 링크는 기존 DownGit 링크와 100% 하위 호환되는 아래 형식을 따릅니다.'
        ],
        code: {
          label: '링크 형식',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['파라미터', '필수 여부', '설명'],
          rows: [
            ['url', '필수', 'URL 인코딩된 GitHub 폴더·파일·리포지토리 주소.'],
            ['fileName', '선택', '저장할 .zip 파일명(.zip 확장자 제외).'],
            ['rootDirectory', '선택', 'true(기본: 폴더로 감싸기), false(ZIP 루트에 바로 풀기), 또는 사용자 지정 폴더명.']
          ]
        }
      },
      {
        heading: '공유 링크를 열 때 바로 자동 다운로드하지 않는 이유',
        paragraphs: [
          '다른 사람이 보낸 DownGit 링크를 열었을 때 원치 않는 백그라운드 다운로드를 막기 위해, 대상 GitHub 리포지토리와 경로를 먼저 보여주는 확인 배너를 띄웁니다.'
        ],
        bullets: [
          '출처가 불분명한 링크로 인한 무단 다운로드와 브라우저 보안 경고를 예방합니다.',
          '저장 전 "파일 미리보기"로 내부 파일 목록과 크기를 먼저 점검할 수 있습니다.',
          '실행 파일이나 스크립트(.exe, .dmg, .bat, .ps1 등)가 포함된 경우 추가 확인을 요청합니다.'
        ]
      },
      {
        heading: '가장 빠르게 링크 생성하기',
        paragraphs: [
          'DownGit 메인 화면에 GitHub 폴더 또는 파일 URL을 붙여넣고 필요하면 옵션에서 ZIP 파일명과 루트 폴더를 지정한 뒤 "공유 링크" 버튼을 눌러 바로 복사하세요.'
        ]
      }
    ],
    faqs: [
      {
        q: '예전 문서에 올라간 기존 DownGit 링크도 여전히 작동하나요?',
        a: '네. #/home?url=...&fileName=...&rootDirectory=... 쿼리 형식은 100% 하위 호환됩니다.'
      },
      {
        q: '특정 태그나 커밋 시점의 폴더로 고정할 수 있나요?',
        a: '네. GitHub에서 특정 태그나 커밋 해시(/tree/<tag-또는-sha>/<폴더>)를 연 상태의 URL을 전달하면 main 브랜치가 업데이트되어도 동일한 버전이 다운로드됩니다.'
      }
    ]
  }
];
