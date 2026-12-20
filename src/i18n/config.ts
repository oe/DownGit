export const LOCALES = ['en', 'zh', 'ja', 'pt', 'es', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];
export const NON_DEFAULT_LOCALES = ['zh', 'ja', 'pt', 'es', 'ko'] as const;
export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];

export interface LocaleMeta {
  code: Locale;
  htmlLang: string;
  hreflang: string;
  ogLocale: string;
  label: string;
  shortLabel: string;
  homePath: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    ogLocale: 'en_US',
    label: 'English',
    shortLabel: 'EN',
    homePath: '/'
  },
  zh: {
    code: 'zh',
    htmlLang: 'zh-Hans',
    hreflang: 'zh-Hans',
    ogLocale: 'zh_CN',
    label: '简体中文',
    shortLabel: '中文',
    homePath: '/zh/'
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja',
    hreflang: 'ja',
    ogLocale: 'ja_JP',
    label: '日本語',
    shortLabel: '日本語',
    homePath: '/ja/'
  },
  pt: {
    code: 'pt',
    htmlLang: 'pt-BR',
    hreflang: 'pt-BR',
    ogLocale: 'pt_BR',
    label: 'Português',
    shortLabel: 'PT',
    homePath: '/pt/'
  },
  es: {
    code: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    ogLocale: 'es_ES',
    label: 'Español',
    shortLabel: 'ES',
    homePath: '/es/'
  },
  ko: {
    code: 'ko',
    htmlLang: 'ko',
    hreflang: 'ko',
    ogLocale: 'ko_KR',
    label: '한국어',
    shortLabel: '한국어',
    homePath: '/ko/'
  }
};

export function getLocaleHomePath(locale: Locale): string {
  return LOCALE_META[locale].homePath;
}

export function getLocalePath(locale: Locale, suffix = '/'): string {
  const normalized = suffix.startsWith('/') ? suffix : `/${suffix}`;
  if (locale === 'en') return normalized;
  if (normalized === '/') return `/${locale}/`;
  return `/${locale}${normalized}`;
}
