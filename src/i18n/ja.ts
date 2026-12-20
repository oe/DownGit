import type { SiteCopy } from './types';

export const ja: SiteCopy = {
  seo: {
    title: 'DownGit — GitHub の特定フォルダ・ファイルだけを ZIP でダウンロード',
    description:
      'git clone 不要。GitHub のリポジトリ内にある特定フォルダや単一ファイルを、ブラウザ上でそのまま ZIP 化してダウンロードできます。Git Trees API による高速取得、ファイルツリープレビュー、プライベートリポジトリ対応。',
    keywords:
      'DownGit, GitHub フォルダ ダウンロード, GitHub 特定フォルダ ダウンロード, GitHub 一部 ダウンロード, GitHub ZIP ダウンロード, GitHub プライベートリポジトリ フォルダ ダウンロード',
    howToName: 'GitHub の特定フォルダだけを ZIP でダウンロードする方法',
    howToDesc: 'DownGit を使ってブラウザから直接 GitHub のディレクトリやファイルをダウンロードする手順。',
    featureList: [
      'git clone なしで GitHub の特定フォルダや単一ファイルを ZIP ダウンロード',
      'Git Trees API でディレクトリ構造を 1 リクエスト取得（自動フォールバック対応）',
      'ファイルサイズ確認・パス検索・個別選択ができるインタラクティブツリー',
      'ローカル完結の GitHub OAuth でプライベートリポジトリにも対応',
      '従来の DownGit 共有ダウンロードリンクと 100% 後方互換'
    ]
  },
  nav: {
    guides: 'ガイド',
    urlConverter: 'URL 変換ツール',
    githubAuth: 'GitHub 連携',
    languageLabel: '言語'
  },
  hero: {
    h1: 'GitHub の特定フォルダ・ファイルを ZIP でダウンロード',
    subtitle:
      'GitHub のディレクトリやファイルの URL を貼り付けるだけ。git clone 不要・サーバー経由なしで、ブラウザ内で直接 ZIP パッケージを作成します。'
  },
  workbench: {
    inputAriaLabel: 'GitHub フォルダまたはファイルの URL',
    placeholder: 'https://github.com/owner/repo/tree/main/path/to/folder',
    clearUrl: 'URL をクリア',
    downloadZip: 'ZIP をダウンロード',
    previewFiles: 'ファイルをプレビュー',
    shareLink: '共有リンクを作成',
    options: 'オプション',
    customFilenameLabel: 'ZIP ファイル名（任意）',
    customFilenamePlaceholder: '例: my-icons',
    rootDirLabel: 'ZIP 内のルートフォルダ',
    rootDirDefault: 'デフォルト（フォルダ名）',
    rootDirNone: 'なし（直下に展開）',
    rootDirCustom: 'カスタム名',
    rootDirCustomPlaceholder: 'フォルダ名を入力',
    recent: '最近の履歴',
    clear: 'クリア',
    cancel: 'キャンセル',
    copy: 'コピー',
    copied: 'コピー済み',
    directDownloadLinkLabel: '直接ダウンロード用リンク（従来の DownGit URL と完全互換）',
    resolving: 'GitHub からディレクトリ構造を取得中...',
    zipping: 'ブラウザ内で ZIP を生成中...',
    downloadingLabel: 'ダウンロード中',
    openOnGitHub: 'GitHub で開く',
    inspectOnGitHub: 'GitHub でリポジトリを確認',
    signInWithGitHub: 'GitHub でサインイン',
    downloadAnyway: 'このままダウンロード',
    rateLimitBanner:
      'GitHub API の未認証上限（60 回/時）に達しました。GitHub 連携を行うと 5,000 回/時に引き上げられます。',
    execWarningPrefix: 'このダウンロードには',
    execWarningSuffix: '信頼できる GitHub リポジトリのファイルのみダウンロード・実行してください。',
    sharedLinkNotice:
      '共有リンク（{repo}）を読み込みました。信頼できるリポジトリのみダウンロードしてください。「ファイルをプレビュー」で中身を確認するか、「ZIP をダウンロード」で続行できます。',
    invalidLinkUrl: 'このリンクに含まれる GitHub URL が正しくありません。',
    invalidGitHubUrl: '有効な GitHub のリポジトリ・フォルダ・ファイル URL を入力してください。',
    invalidPreviewUrl: 'プレビューする有効な GitHub フォルダまたはファイル URL を入力してください。',
    invalidShareUrl: '先に有効な GitHub URL を入力してください。',
    emptyDir: 'このディレクトリにはファイルが見つかりませんでした。',
    repoRootNotice:
      'リポジトリのルート URL です（GitHub Archive で全体をダウンロードします）。特定のサブフォルダだけ欲しい場合は、GitHub で開いてフォルダ URL をコピーしてください。',
    authSuccessNotice: 'GitHub 連携が完了しました！API 上限が 5,000 回/時に拡張されました。',
    signedOutNotice: 'GitHub 連携を解除しました。',
    cancelledNotice: 'ダウンロードをキャンセルしました。',
    savedPrefix: '保存完了:',
    filesWord: '件のファイル',
    fileWord: '件のファイル',
    apiCallWord: 'API 呼び出し',
    apiCallsWord: 'API 呼び出し',
    failedWord: '件失敗'
  },
  popover: {
    connected: 'GitHub 連携済み',
    quotaTitle: 'GitHub API 残量',
    freeTier: '未認証 · 60 回/時',
    authedTier: '5,000 回/時',
    remaining: '残り回数',
    resetsIn: 'リセットまで',
    checking: 'API 残量を取得中...',
    authedHintPrefix: '連携アカウント:',
    authedHintSuffix: 'クォータは GitHub アカウント全体で共有されます。クリックして権限変更やサインアウトができます。',
    unauthedHint:
      '未認証枠（60 回/時）は GitHub によりグローバル IP 単位で集計されるため、共有 VPN や社内ネットワークでも消費されます。',
    unauthedUpgrade:
      'GitHub 連携で 5,000 回/時（アカウント専用）に引き上げ、プライベートリポジトリにも対応します。',
    rateLimitGuideLink: '残量が減る理由は？403 レート制限ガイドを見る →'
  },
  authModal: {
    title: 'GitHub 連携',
    quotaLabel: 'GitHub API 残量',
    left: '残り',
    resetsIn: '後にリセット',
    scopeHeading: 'アクセス権限',
    publicTitle: 'パブリックリポジトリのみ（推奨）',
    publicDesc: '最小限の権限で GitHub API 上限を 60 回/時から 5,000 回/時に引き上げます。',
    privateTitle: 'パブリック＋プライベートリポジトリ',
    privateDesc: 'repo スコープを追加し、プライベートリポジトリ内のフォルダもダウンロード可能にします。',
    localFirstLead: 'ローカル完結:',
    localFirstBody:
      'GitHub の access_token は Base64 エンコードされ、お使いのブラウザの localStorage のみに保存されます（サーバーには一切保存されません）。認証後は元のページに自動で戻ります。',
    signOut: 'サインアウト',
    cancel: 'キャンセル',
    continueWithGitHub: 'GitHub で続行',
    closeModal: '閉じる'
  },
  fileTree: {
    ofWord: '/',
    filesSelected: '件を選択中',
    left: '残り',
    downloadSelected: '選択したファイルをダウンロード',
    filterPlaceholder: 'パスでファイルを絞り込み...',
    selectAll: 'すべて選択',
    clear: '選択解除',
    noMatchPrefix: '一致するファイルがありません:',
    filesLabel: 'ファイル'
  },
  sections: {
    howToTitle: '3 ステップで GitHub フォルダをダウンロード',
    steps: [
      {
        title: 'GitHub の URL をコピー',
        desc: '目的のフォルダやファイルを GitHub で開き、アドレスバーの URL をコピーします（スラッシュ付きブランチ名にも対応）。'
      },
      {
        title: 'プレビューまたは即ダウンロード',
        desc: 'そのまま「ZIP をダウンロード」するか、「ファイルをプレビュー」でサイズ確認・必要なファイルだけの選択ができます。'
      },
      {
        title: 'ブラウザ内で ZIP 保存・共有',
        desc: 'ファイルを並列取得してローカルで圧縮保存します。README や手順書に貼れる共有リンクもワンクリックで作成可能です。'
      }
    ],
    featuresTitle: '高速・省クォータ・プライバシー重視',
    features: [
      {
        lead: '1 回の Git Trees API で取得:',
        desc: 'サブフォルダごとに API を消費せず、ディレクトリ全体の構成を 1 リクエストで一括取得します。'
      },
      {
        lead: '並列ダウンロード＆中断対応:',
        desc: '最大 6 並列で高速取得し、進捗バイト数の表示やワンクリックでのキャンセルに対応しています。'
      },
      {
        lead: 'プライベートリポジトリ対応:',
        desc: 'repo 権限で連携すると GitHub Git Blobs API 経由でブラウザから直接取得。外部サーバーを経由しません。'
      }
    ],
    bookmarkletTitle: 'ワンクリック ブックマークレット',
    bookmarkletDesc:
      '下のボタンをブラウザのブックマークバーにドラッグしてください。GitHub でフォルダを開いている時にクリックするだけで DownGit を開けます。',
    bookmarkletButton: 'このフォルダを DownGit',
    bookmarkletHint: 'ブックマークバーへドラッグ',
    guidesCardTitle: 'GitHub ダウンロードガイド',
    guidesCardDesc:
      'DownGit・git sparse-checkout・degit の比較、60 回/時 API 制限の解消法、プライベートリポジトリ手順。',
    faqTitle: 'よくある質問',
    faqs: [
      {
        q: 'リポジトリ全体を clone せずに、特定のフォルダだけダウンロードできますか？',
        a: 'はい。GitHub で目的のフォルダを開いて URL（/tree/ブランチ名/フォルダパス）をコピーし、DownGit に貼り付けて「ZIP をダウンロード」を押すだけで、そのフォルダだけをブラウザ上で ZIP 化して保存できます。'
      },
      {
        q: 'GitHub API のレート制限（60 回/時）に引っかかった場合はどうすればよいですか？',
        a: '未認証状態では IP あたり 1 時間 60 回に制限されています。右上の「GitHub 連携」からサインイン（パブリックリポジトリのみで十分）すると、即座に 5,000 回/時まで引き上げられ、元のダウンロード URL も保持されます。'
      },
      {
        q: 'プライベートリポジトリのフォルダもダウンロードできますか？',
        a: '可能です。「GitHub 連携」で「パブリック＋プライベートリポジトリ」（repo スコープ）を選んで認証すると、ブラウザから GitHub Git Blobs API へ直接アクセスして安全に取得します。'
      },
      {
        q: '共有リンクや URL パラメータの仕様はどうなっていますか？',
        a: '#/home?url=... 形式のリンクに加え、fileName や rootDirectory（true / false / カスタム名）パラメータに対応しています。従来の DownGit リンクも 100% そのまま動作します。'
      },
      {
        q: '安全性は大丈夫ですか？GitHub トークンはどこに保存されますか？',
        a: 'ファイル取得から ZIP 圧縮まですべてブラウザ内で完結します。認証トークンも Base64 エンコードの上でお使いのブラウザの localStorage にのみ保存され、サーバーには一切送信・保存されません。'
      },
      {
        q: 'ダウンロード前に中身を確認して必要なファイルだけ選べますか？',
        a: 'はい。「ファイルをプレビュー」を押すとツリー形式でファイル一覧とサイズが表示され、パス検索やチェックボックスで必要なファイルだけ選んで ZIP 化できます。'
      }
    ],
    toolsTitle: 'forthink のその他のローカル完結ツール',
    toolsSubtitle: 'ブラウザ上で動作するシンプルな開発者向け Web ツール＆拡張機能 · アカウント不要',
    allTools: '全 11 ツールを見る',
    support: '支援する'
  }
};
