import type { Locale } from '../../i18n/config';
import { EN_GUIDES } from './en';
import { ES_GUIDES } from './es';
import { JA_GUIDES } from './ja';
import { KO_GUIDES } from './ko';
import { PT_GUIDES } from './pt';
import type { Guide, GuideFaq, GuideSection } from './types';
import { ZH_GUIDES } from './zh';

export type { Guide, GuideFaq, GuideSection };

export const GUIDES = EN_GUIDES;

const GUIDES_BY_LOCALE: Record<Locale, Guide[]> = {
  en: EN_GUIDES,
  zh: ZH_GUIDES,
  ja: JA_GUIDES,
  pt: PT_GUIDES,
  es: ES_GUIDES,
  ko: KO_GUIDES
};

export function getGuides(locale: Locale = 'en'): Guide[] {
  return GUIDES_BY_LOCALE[locale] || EN_GUIDES;
}

export function getGuideBySlug(slug: string, locale: Locale = 'en'): Guide | undefined {
  return getGuides(locale).find((g) => g.slug === slug);
}
