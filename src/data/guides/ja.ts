import type { Guide } from './types';

export const JA_GUIDES: Guide[] = [
  {
    slug: 'downgit-vs-sparse-checkout-vs-degit',
    title: 'DownGit vs git sparse-checkout vs degit：GitHub フォルダ単体取得の最適解を比較',
    shortTitle: 'DownGit vs sparse-checkout vs degit',
    description:
      'ブラウザ完結の DownGit、Git 標準の sparse-checkout、CLI ツールの degit を比較。モノレポ・Private リポジトリ・Git 未導入環境での使い分けを解説します。',
    keywords:
      'DownGit sparse-checkout 比較, degit DownGit 違い, GitHub フォルダ 単体 ダウンロード, 部分クローン',
    category: '比較',
    readingTime: '読了目安 4分',
    updatedAt: '2026-12-19',
    summary:
      '特定フォルダのファイルだけを今すぐ ZIP で欲しいならインストール不要の DownGit が最速です。Git 履歴を残して開発を続けるなら git sparse-checkout、CLI からテンプレートを繰り返し取得するなら degit が向いています。',
    sections: [
      {
        heading: '3つの手法の比較一覧',
        paragraphs: [
          'GitHub にはサブディレクトリだけを ZIP ダウンロードする標準ボタンがありません。実務では主に DownGit（ブラウザ）、git sparse-checkout（Git 標準）、degit（Node CLI）の3つから選ぶことになります。'
        ],
        table: {
          headers: ['比較項目', 'DownGit（ブラウザ）', 'git sparse-checkout', 'degit（CLI）'],
          rows: [
            ['事前インストール', '不要（ブラウザのみ）', 'Git 2.25+ CLI', 'Node.js / npx'],
            ['.git 履歴の保持', 'なし（クリーンな ZIP）', 'あり（完全/浅いクローン）', 'なし（クリーンコピー）'],
            ['Private リポジトリ', '対応（任意の OAuth）', '対応（SSH / PAT）', '一部対応（git モード）'],
            ['個別ファイルの選択', '対応（ツリーUIで選択）', 'cone / パターン指定', 'フォルダ単位のみ'],
            ['ワンクリック共有リンク', '対応（#/home?url=...）', '非対応', '非対応'],
            ['向いている用途', '単発取得・ドキュメント共有', 'モノレポでの継続開発', 'CLI テンプレート展開']
          ]
        }
      },
      {
        heading: 'DownGit を選ぶべきケース',
        paragraphs: [
          'DownGit はブラウザ内で完結します。GitHub Git Trees API を1回だけ呼び出してツリーを取得し、必要なファイルだけを選んでローカルメモリ上で ZIP 化するため、サーバー中継は一切発生しません。'
        ],
        bullets: [
          '巨大なリポジトリやモノレポから特定ディレクトリだけを素早く取り出したいとき。',
          'Git 未導入の端末や、README・ハンズオン資料にフォルダ直リンクを貼りたいとき。',
          'ダウンロード前にファイルサイズを確認し、不要なアセットを外して ZIP 化したいとき。',
          'Private リポジトリ内の特定フォルダを OAuth 連携で手早く取得したいとき。'
        ]
      },
      {
        heading: 'git sparse-checkout を選ぶべきケース',
        paragraphs: [
          'コミット履歴を参照したい場合や、今後の変更を pull / push する予定がある場合は git sparse-checkout が正攻法です。--filter=blob:none を組み合わせると対象外のオブジェクト取得を抑えられます。'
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
        heading: 'degit を選ぶべきケース',
        paragraphs: [
          'degit はリポジトリのアーカイブを取得して .git なしで特定サブディレクトリを展開します。Node.js 環境が前提のセットアップスクリプトやスターターテンプレート配布と好相性です。'
        ],
        code: {
          label: 'Shell（Node.js）',
          content: `npx degit <owner>/<repo>/path/to/folder my-local-folder`
        }
      }
    ],
    faqs: [
      {
        q: 'DownGit は git clone より速いですか？',
        a: '大規模リポジトリ内の小さなフォルダを取得する場合、履歴や無関係なディレクトリを落とさずに並列取得するため、通常の git clone より大幅に高速です。'
      },
      {
        q: '数千ファイルある巨大フォルダでも使えますか？',
        a: 'ブラウザメモリ上で ZIP を組み立てるため、数百ファイル・数十 MB 程度までが快適です。数 GB 規模のディレクトリには git sparse-checkout をおすすめします。'
      }
    ]
  },
  {
    slug: 'download-private-github-folder',
    title: 'Private リポジトリの特定フォルダを clone せずに ZIP ダウンロードする方法',
    shortTitle: 'Private リポジトリのフォルダ取得',
    description:
      '任意の GitHub OAuth を使い、トークンやソースコードを外部サーバーへ送らずに Private リポジトリのフォルダをブラウザ内で安全に取得する手順を解説します。',
    keywords:
      'GitHub Private リポジトリ フォルダ ダウンロード, プライベートリポジトリ ZIP, DownGit OAuth',
    category: 'Private 対応',
    readingTime: '読了目安 3分',
    updatedAt: '2026-12-19',
    summary:
      'DownGit で Private リポジトリのフォルダを取得するには、ヘッダーから GitHub OAuth（repo スコープ）でログインし、対象 URL を貼って ZIP ダウンロードするだけです。トークンもファイルもブラウザ外には送信されません。',
    sections: [
      {
        heading: '未ログインだと Private リポジトリが 404 になる理由',
        paragraphs: [
          'GitHub はリポジトリの存在有無を外部から推測されないよう、未認証の Private リポジトリへのアクセスに対して 403 ではなく HTTP 404 を返します。そのためブラウザツールから取得するには repo 読み取り権限付きのアクセストークンが必要です。'
        ]
      },
      {
        heading: '手順：DownGit で Private フォルダを取得する',
        bullets: [
          'DownGit 右上の GitHub 認証ボタンを開き、Private リポジトリ対応（repo スコープ）でサインインします。',
          '発行された OAuth トークンはお使いのブラウザの localStorage のみに保存されます。',
          'GitHub から Private フォルダの URL（/tree/<branch>/<folder> など）をコピーして入力欄に貼り付けます。',
          '必要に応じて「ファイル一覧をプレビュー」で中身とサイズを確認し、必要なファイルだけを選択します。',
          '「ZIP をダウンロード」をクリックすると、ブラウザから GitHub API へ直接アクセスしてローカルで ZIP を生成します。'
        ]
      },
      {
        heading: 'セキュリティとプライバシー設計',
        paragraphs: [
          'DownGit はローカルファースト設計です。リポジトリのファイルはブラウザから api.github.com へ直接取得され、ZIP 圧縮もクライアント側で完結します。'
        ],
        bullets: [
          'トークン管理：localStorage にのみ保持され、サインアウトで即時削除できます。',
          '組織の SAML SSO：企業 Organization で SAML SSO が有効な場合、GitHub の Settings > Applications から対象組織の SSO 承認を行ってください。',
          '権限の取り消し：GitHub の Authorized OAuth Apps からいつでも連携を解除できます。'
        ]
      }
    ],
    faqs: [
      {
        q: 'ログイン後も Private リポジトリが 404 になるのはなぜですか？',
        a: '主に2つの原因があります。ログイン時に公開リポジトリ専用スコープを選んだ場合、または SAML SSO が必須の Organization 配下で OAuth アプリの SSO 承認が未完了の場合です。'
      },
      {
        q: 'Private なソースコードが DownGit サーバーに保存されますか？',
        a: 'いいえ。すべての取得・圧縮処理はブラウザ内のみで実行されます。'
      }
    ]
  },
  {
    slug: 'github-api-rate-limit',
    title: 'GitHub API の 403 レート制限（Rate Limit）を解消する方法',
    shortTitle: 'GitHub API 403 制限の解消',
    description:
      '匿名アクセス時の 60 回/時間（IP 単位）制限に引っかかる原因と、GitHub OAuth で 5,000 回/時間へ引き上げる方法をわかりやすく解説します。',
    keywords:
      'GitHub API rate limit 403 対処, DownGit API 制限, GitHub 60回 制限, 5000回 引き上げ',
    category: 'トラブル対処',
    readingTime: '読了目安 3分',
    updatedAt: '2026-12-19',
    summary:
      '未認証の GitHub API は IP あたり 1 時間 60 回に制限されており、社内ネットワークや共有 VPN ではすぐに上限へ達します。GitHub OAuth でログインするとアカウント単位で 5,000 回/時間まで拡張され、共有 IP の影響を受けなくなります。',
    sections: [
      {
        heading: '匿名アクセスと認証済みアクセスの上限比較',
        table: {
          headers: ['モード', '1時間あたりの上限', 'カウント単位', '共有 IP の影響'],
          rows: [
            ['匿名（未ログイン）', '60 リクエスト / 時間', 'IP アドレス単位', '同じ VPN・社内 NAT の全員で共有'],
            ['GitHub OAuth ログイン', '5,000 リクエスト / 時間', 'GitHub アカウント単位', '個人専用枠のため共有 IP の影響なし']
          ]
        }
      },
      {
        heading: '何もしていないのに残量が減っていたり、更新のたびに数値が上下する理由',
        paragraphs: [
          '未認証の上限は GitHub 側で送信元のグローバル IP アドレスごとに集計されるため、初回アクセス時点で 60 未満だったり、ページを再読み込みするたびに残量が増減（例：42 → 53）することがあります。'
        ],
        bullets: [
          '共有 VPN・プロキシ・社内 NAT：同じグローバル IP を共有する他ユーザーのリクエストも同じ 60 回/時間枠から消費されます。',
          '複数出口 IP のローテーション：プロキシや VPN が複数 IP で負荷分散している場合、1 回目は IP A（残り 42）、次の更新は IP B（残り 53）を経由し数値が変動します。',
          'IPv4 / IPv6 デュアルスタック切替：ブラウザが IPv4 と IPv6 を交互に使う環境では、GitHub がそれぞれ別 IP としてカウントします。',
          'サインイン後は安定：GitHub OAuth で連携するとアカウント単位（5,000 回/時間）に切り替わり、IP 変動の影響を受けなくなります。'
        ]
      },
      {
        heading: 'DownGit が API 消費を最小限に抑える仕組み',
        paragraphs: [
          '一般的な再帰型のフォルダ取得手法はサブディレクトリごとに Contents API を呼び出すため、1回のダウンロードで多くの枠を消費します。DownGit では以下の仕組みで消費を抑えています。'
        ],
        bullets: [
          'Git Trees API の単一リクエスト化：ネストが深いフォルダでも 1 回の API 呼び出しでツリー全体を取得します。',
          'Public リポジトリは Raw 直接取得：ファイル本体は raw.githubusercontent.com から取得するため REST API 枠を消費しません。',
          'リアルタイム残量表示：ヘッダーの API バッジにホバーすると残り回数とリセット時刻を確認できます。'
        ]
      },
      {
        heading: '今すぐ 403 エラーを回避するには',
        bullets: [
          '最短解決：ヘッダーから GitHub でサインインし、60 回/時間 → 5,000 回/時間へ切り替えます。',
          '未ログインのまま使いたい場合：混雑した共有 VPN を切るか、残量バッジに表示されるリセット時刻まで待ちます。',
          '大規模モノレポではリポジトリルートではなく対象サブフォルダの URL を直接指定してください。'
        ]
      }
    ],
    faqs: [
      {
        q: '初回アクセスなのにいきなり 403 制限が出たのはなぜですか？',
        a: '企業ネットワーク、大学 Wi-Fi、共有 VPN など同じ送信元 IP を複数人で共有している環境では、他ユーザーの匿名リクエストと合算されて 60 回上限に達することがあります。'
      },
      {
        q: 'Public ファイルを 100 件ダウンロードすると 100 回消費しますか？',
        a: 'いいえ。ブランチとツリー取得に 1〜2 回使うだけで、ファイル本体は raw.githubusercontent.com から直接取得するため API 枠は減りません。'
      }
    ]
  },
  {
    slug: 'shareable-download-link',
    title: '任意の GitHub フォルダの共有ダウンロードリンクを作成する方法',
    shortTitle: '共有ダウンロードリンク作成',
    description:
      'README や技術記事・教材に埋め込める、後方互換 100% の DownGit 共有 URL（#/home?url=...）の仕様と安全な確認フローを解説します。',
    keywords:
      'GitHub フォルダ 直リンク, DownGit 共有リンク 作り方, README ダウンロードボタン, rootDirectory',
    category: 'ワークフロー',
    readingTime: '読了目安 3分',
    updatedAt: '2026-12-19',
    summary:
      'DownGit のハッシュ URL（#/home?url=...）を使えば、特定の GitHub フォルダを 1 クリックで開ける共有リンクを簡単に作成できます。開いた際に自動ダウンロードは走らず、対象リポジトリを確認してから安全に保存できます。',
    sections: [
      {
        heading: 'URL パラメータ仕様',
        paragraphs: [
          '共有リンクは既存の DownGit URL と 100% 互換性のあるハッシュパラメータで構成されます。'
        ],
        code: {
          label: 'リンク形式',
          content: `#/home?url=<encoded-github-url>&fileName=<zip-name>&rootDirectory=<true|false|custom-folder>`
        },
        table: {
          headers: ['パラメータ', '必須', '説明'],
          rows: [
            ['url', '必須', 'URL エンコードした GitHub のフォルダ・ファイル・リポジトリ URL。'],
            ['fileName', '任意', '保存する .zip ファイル名（拡張子不要）。'],
            ['rootDirectory', '任意', 'true（既定：親フォルダ付き）、false（ZIP 直下に展開）、または任意のフォルダ名。']
          ]
        }
      },
      {
        heading: '共有リンクを開いても即座に自動ダウンロードしない理由',
        paragraphs: [
          '第三者から共有されたリンクを開いた際、DownGit は意図しないバックグラウンドダウンロードを防ぎ、対象のリポジトリ名とパスを明示する確認バナーを表示します。'
        ],
        bullets: [
          '不審なリンクによるドライブバイダウンロードやブラウザの誤検知を防止します。',
          '保存前に「ファイル一覧をプレビュー」で中身を確認できます。',
          '実行可能ファイルやスクリプト（.exe、.dmg、.bat、.ps1 など）が含まれる場合は追加の確認ダイアログを表示します。'
        ]
      },
      {
        heading: 'リンクを手早く生成するには',
        paragraphs: [
          'DownGit トップページに GitHub のフォルダまたはファイル URL を貼り付け、必要に応じてオプションで ZIP 名やルートフォルダを指定して「共有リンクを作成」を押すだけでコピーできます。'
        ]
      }
    ],
    faqs: [
      {
        q: '過去の記事に貼られた既存の DownGit リンクも動きますか？',
        a: 'はい。#/home?url=...&fileName=...&rootDirectory=... 形式は 100% 後方互換性を維持しています。'
      },
      {
        q: '特定のタグやコミット時点のフォルダに固定できますか？',
        a: 'はい。GitHub 上でタグやコミットハッシュ（/tree/<tag-or-sha>/<folder>）を表示した状態の URL を使えば、main ブランチが更新されても同じ内容を配布できます。'
      }
    ]
  }
];
