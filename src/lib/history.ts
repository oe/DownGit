import type { GitHubTargetKind, HistoryItem } from './types';

const HISTORY_KEY = 'downgit-history-v1';
const MAX_ITEMS = 8;

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

export function addHistoryItem(url: string, label: string, kind: GitHubTargetKind): HistoryItem[] {
  const existing = loadHistory().filter((item) => item.url !== url);
  const next: HistoryItem[] = [
    { url, label, kind, timestamp: Date.now() },
    ...existing
  ].slice(0, MAX_ITEMS);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}
