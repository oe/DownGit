import type { Locale } from '../i18n/config';
import type { PromoItem } from './types';

export type PromoSlot = 'download_card' | 'footer_grid' | 'top_bar' | 'readme';

export function buildUtmUrl(baseUrl: string, slot: PromoSlot, slug: string): string {
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}utm_source=downgit&utm_medium=${encodeURIComponent(slot)}&utm_campaign=${encodeURIComponent(slug)}`;
}

export function isChineseLocale(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /^zh\b/i.test((navigator.language || '').trim());
}

export const TIER1_TOOLS: PromoItem[] = [
  {
    slug: 'twofold',
    name: 'Twofold',
    tag: 'Web tool',
    headline: 'Need to compare these files?',
    desc: 'Compare local files and folders in your browser without uploading.',
    baseUrl: 'https://diff.forth.ink/'
  },
  {
    slug: 'nomio',
    name: 'Nomio',
    tag: 'Web tool',
    headline: 'Organizing downloaded files?',
    desc: 'Batch rename local files with numbering, rules, and scripts.',
    baseUrl: 'https://nomio.forth.ink/'
  },
  {
    slug: 'wireflip',
    name: 'Wireflip',
    tag: 'Extension',
    headline: 'Debugging APIs locally?',
    desc: 'Intercept, rewrite, and mock HTTP requests in Chrome or Firefox.',
    baseUrl: 'https://wireflip.forth.ink/'
  },
  {
    slug: 'request-orbit',
    name: 'RequestOrbit',
    tag: 'Extension',
    headline: 'Testing request rules?',
    desc: 'Manage local request debug rules in Chrome, Edge, and Firefox.',
    baseUrl: 'https://request.forth.ink/'
  }
];

export const INWORDS_TOOL: PromoItem = {
  slug: 'inwords',
  name: 'Inwords · 言途',
  tag: 'Web tool',
  headline: '也在用 AI 或准备英文面试？',
  desc: '面向工作、AI 对话、面试与出行的实用英语练习工具。',
  baseUrl: 'https://inwords.forth.ink/',
  zhOnly: true
};

export const FORTHINK_APPS_BASE = 'https://forth.ink/apps/';
export const FORTHINK_DONATE_BASE = 'https://forth.ink/donate/';

const LOCALIZED_PROMOS: Record<Locale, PromoItem[]> = {
  en: TIER1_TOOLS,
  zh: [
    {
      slug: 'twofold',
      name: 'Twofold',
      tag: '网页工具',
      headline: '需要对比这些文件吗？',
      desc: '在浏览器中本地对比文件与文件夹差异，无需上传。',
      baseUrl: 'https://diff.forth.ink/'
    },
    {
      slug: 'nomio',
      name: 'Nomio',
      tag: '网页工具',
      headline: '正在整理下载的文件？',
      desc: '使用规则、编号与脚本在本地批量重命名文件。',
      baseUrl: 'https://nomio.forth.ink/'
    },
    {
      slug: 'wireflip',
      name: 'Wireflip',
      tag: '浏览器扩展',
      headline: '正在本地调试 API？',
      desc: '在 Chrome 或 Firefox 中拦截、改写并 Mock HTTP 请求。',
      baseUrl: 'https://wireflip.forth.ink/'
    },
    {
      slug: 'request-orbit',
      name: 'RequestOrbit',
      tag: '浏览器扩展',
      headline: '需要管理请求调试规则？',
      desc: '在 Chrome、Edge 和 Firefox 中本地管理 HTTP 请求规则。',
      baseUrl: 'https://request.forth.ink/'
    }
  ],
  ja: [
    {
      slug: 'twofold',
      name: 'Twofold',
      tag: 'Web ツール',
      headline: 'ファイルを比較しますか？',
      desc: 'アップロード不要でブラウザ上でローカルファイル・フォルダを比較。',
      baseUrl: 'https://diff.forth.ink/'
    },
    {
      slug: 'nomio',
      name: 'Nomio',
      tag: 'Web ツール',
      headline: 'ダウンロードしたファイルを整理中ですか？',
      desc: 'ルールや連番、スクリプトでローカルファイルを一括リネーム。',
      baseUrl: 'https://nomio.forth.ink/'
    },
    {
      slug: 'wireflip',
      name: 'Wireflip',
      tag: '拡張機能',
      headline: 'API をローカルでデバッグ中ですか？',
      desc: 'Chrome / Firefox で HTTP リクエストを傍受・書き換え・モック。',
      baseUrl: 'https://wireflip.forth.ink/'
    },
    {
      slug: 'request-orbit',
      name: 'RequestOrbit',
      tag: '拡張機能',
      headline: 'リクエストルールをテスト中ですか？',
      desc: 'Chrome・Edge・Firefox でローカルのリクエストデバッグルールを管理。',
      baseUrl: 'https://request.forth.ink/'
    }
  ],
  pt: [
    {
      slug: 'twofold',
      name: 'Twofold',
      tag: 'Ferramenta web',
      headline: 'Precisa comparar esses arquivos?',
      desc: 'Compare arquivos e pastas locais no navegador sem enviar nada.',
      baseUrl: 'https://diff.forth.ink/'
    },
    {
      slug: 'nomio',
      name: 'Nomio',
      tag: 'Ferramenta web',
      headline: 'Organizando os arquivos baixados?',
      desc: 'Renomeie arquivos locais em lote com numeração, regras e scripts.',
      baseUrl: 'https://nomio.forth.ink/'
    },
    {
      slug: 'wireflip',
      name: 'Wireflip',
      tag: 'Extensão',
      headline: 'Depurando APIs localmente?',
      desc: 'Intercepte, reescreva e simule requisições HTTP no Chrome ou Firefox.',
      baseUrl: 'https://wireflip.forth.ink/'
    },
    {
      slug: 'request-orbit',
      name: 'RequestOrbit',
      tag: 'Extensão',
      headline: 'Testando regras de requisição?',
      desc: 'Gerencie regras locais de depuração no Chrome, Edge e Firefox.',
      baseUrl: 'https://request.forth.ink/'
    }
  ],
  es: [
    {
      slug: 'twofold',
      name: 'Twofold',
      tag: 'Herramienta web',
      headline: '¿Necesitas comparar estos archivos?',
      desc: 'Compara archivos y carpetas locales en el navegador sin subir nada.',
      baseUrl: 'https://diff.forth.ink/'
    },
    {
      slug: 'nomio',
      name: 'Nomio',
      tag: 'Herramienta web',
      headline: '¿Organizando los archivos descargados?',
      desc: 'Renombra archivos locales por lotes con numeración, reglas y scripts.',
      baseUrl: 'https://nomio.forth.ink/'
    },
    {
      slug: 'wireflip',
      name: 'Wireflip',
      tag: 'Extensión',
      headline: '¿Depurando APIs localmente?',
      desc: 'Intercepta, reescribe y simula peticiones HTTP en Chrome o Firefox.',
      baseUrl: 'https://wireflip.forth.ink/'
    },
    {
      slug: 'request-orbit',
      name: 'RequestOrbit',
      tag: 'Extensión',
      headline: '¿Probando reglas de petición?',
      desc: 'Gestiona reglas locales de depuración en Chrome, Edge y Firefox.',
      baseUrl: 'https://request.forth.ink/'
    }
  ],
  ko: [
    {
      slug: 'twofold',
      name: 'Twofold',
      tag: '웹 도구',
      headline: '이 파일들을 비교해야 하나요?',
      desc: '업로드 없이 브라우저에서 로컬 파일과 폴더를 바로 비교합니다.',
      baseUrl: 'https://diff.forth.ink/'
    },
    {
      slug: 'nomio',
      name: 'Nomio',
      tag: '웹 도구',
      headline: '다운로드한 파일을 정리 중인가요?',
      desc: '번호 매기기, 규칙, 스크립트로 로컬 파일 이름을 일괄 변경하세요.',
      baseUrl: 'https://nomio.forth.ink/'
    },
    {
      slug: 'wireflip',
      name: 'Wireflip',
      tag: '확장 프로그램',
      headline: '로컬에서 API를 디버깅 중인가요?',
      desc: 'Chrome 또는 Firefox에서 HTTP 요청을 가로채고 재작성·모킹합니다.',
      baseUrl: 'https://wireflip.forth.ink/'
    },
    {
      slug: 'request-orbit',
      name: 'RequestOrbit',
      tag: '확장 프로그램',
      headline: '요청 규칙을 테스트 중인가요?',
      desc: 'Chrome, Edge, Firefox에서 로컬 요청 디버그 규칙을 관리합니다.',
      baseUrl: 'https://request.forth.ink/'
    }
  ]
};

export function getLocalizedTier1Tools(locale: Locale = 'en'): PromoItem[] {
  return LOCALIZED_PROMOS[locale] || TIER1_TOOLS;
}
