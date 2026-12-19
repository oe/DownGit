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
