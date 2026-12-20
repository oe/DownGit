import {
  LOCALE_META,
  LOCALES,
  NON_DEFAULT_LOCALES,
  getLocaleHomePath,
  getLocalePath,
  type Locale,
  type LocaleMeta,
  type NonDefaultLocale
} from './config';
import { en } from './en';
import { es } from './es';
import { ja } from './ja';
import { ko } from './ko';
import { pt } from './pt';
import { getSubpageCopy, type SubpageCopy } from './subpages';
import { getToolsCopy } from './tools';
import type { ClientAppCopy, SiteCopy } from './types';
import { zh } from './zh';

export {
  LOCALE_META,
  LOCALES,
  NON_DEFAULT_LOCALES,
  getLocaleHomePath,
  getLocalePath,
  getSubpageCopy
};
export type { ClientAppCopy, Locale, LocaleMeta, NonDefaultLocale, SiteCopy, SubpageCopy };

const DICTIONARIES: Record<Locale, SiteCopy> = {
  en,
  zh,
  ja,
  pt,
  es,
  ko
};

const CLIENT_UI: Record<Locale, ClientAppCopy['ui']> = {
  en: {
    tryLabel: 'Try',
    dismissSuggestion: 'Dismiss suggestion',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    switchToSystem: 'Follow system theme',
    notConnected: 'Not connected',
    checking: 'Checking...',
    authExpired: 'Auth expired',
    authCheckFailed: 'Auth check failed',
    networkError: 'Network error',
    publicOnly: 'public only',
    publicAndPrivate: 'public + private'
  },
  zh: {
    tryLabel: '试试',
    dismissSuggestion: '关闭推荐',
    switchToLight: '切换为浅色模式',
    switchToDark: '切换为深色模式',
    switchToSystem: '跟随系统主题',
    notConnected: '未连接',
    checking: '检查中...',
    authExpired: '授权已过期',
    authCheckFailed: '授权检查失败',
    networkError: '网络错误',
    publicOnly: '仅公开仓库',
    publicAndPrivate: '公开 + 私有仓库'
  },
  ja: {
    tryLabel: 'おすすめ',
    dismissSuggestion: '提案を閉じる',
    switchToLight: 'ライトモードに切り替え',
    switchToDark: 'ダークモードに切り替え',
    switchToSystem: 'システム設定に合わせる',
    notConnected: '未接続',
    checking: '確認中...',
    authExpired: '認証の有効期限切れ',
    authCheckFailed: '認証の確認に失敗しました',
    networkError: 'ネットワークエラー',
    publicOnly: '公開リポジトリのみ',
    publicAndPrivate: '公開 + プライベート'
  },
  pt: {
    tryLabel: 'Experimente',
    dismissSuggestion: 'Dispensar sugestão',
    switchToLight: 'Mudar para modo claro',
    switchToDark: 'Mudar para modo escuro',
    switchToSystem: 'Seguir tema do sistema',
    notConnected: 'Não conectado',
    checking: 'Verificando...',
    authExpired: 'Autenticação expirada',
    authCheckFailed: 'Falha ao verificar autenticação',
    networkError: 'Erro de rede',
    publicOnly: 'somente públicos',
    publicAndPrivate: 'públicos + privados'
  },
  es: {
    tryLabel: 'Prueba',
    dismissSuggestion: 'Cerrar sugerencia',
    switchToLight: 'Cambiar a modo claro',
    switchToDark: 'Cambiar a modo oscuro',
    switchToSystem: 'Seguir tema del sistema',
    notConnected: 'No conectado',
    checking: 'Comprobando...',
    authExpired: 'Sesión expirada',
    authCheckFailed: 'Error al comprobar sesión',
    networkError: 'Error de red',
    publicOnly: 'solo públicos',
    publicAndPrivate: 'públicos + privados'
  },
  ko: {
    tryLabel: '추천',
    dismissSuggestion: '제안 닫기',
    switchToLight: '라이트 모드로 전환',
    switchToDark: '다크 모드로 전환',
    switchToSystem: '시스템 테마 따르기',
    notConnected: '연결되지 않음',
    checking: '확인 중...',
    authExpired: '인증 만료됨',
    authCheckFailed: '인증 확인 실패',
    networkError: '네트워크 오류',
    publicOnly: '공개 저장소만',
    publicAndPrivate: '공개 + 비공개 저장소'
  }
};

export function getCopy(locale: Locale = 'en'): SiteCopy {
  return DICTIONARIES[locale] || en;
}

export function getClientCopy(locale: Locale = 'en'): ClientAppCopy {
  const copy = getCopy(locale);
  const subNav = getSubpageCopy(locale).nav;
  const toolItems = getToolsCopy(locale).hub.cards.map(({ title, badge, pathSuffix }) => ({
    title,
    badge,
    pathSuffix
  }));
  return {
    nav: {
      downloader: subNav.downloader,
      guides: subNav.guides,
      linkTools: subNav.urlConverter,
      githubAuth: copy.nav.githubAuth,
      languageLabel: copy.nav.languageLabel
    },
    toolItems,
    hero: copy.hero,
    workbench: copy.workbench,
    popover: copy.popover,
    authModal: copy.authModal,
    fileTree: copy.fileTree,
    ui: CLIENT_UI[locale] || CLIENT_UI.en
  };
}
