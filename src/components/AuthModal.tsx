import { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import type { ClientAppCopy } from '../i18n/types';
import type { AuthStatus, RateLimitInfo } from '../lib/types';
import { GitHubIcon } from './GitHubIcon';

interface AuthModalProps {
  copy: ClientAppCopy['authModal'];
  statusLabel: string;
  open: boolean;
  authStatus: AuthStatus;
  rateLimit: RateLimitInfo | null;
  onClose: () => void;
  onStartAuth: (scope: '' | 'repo') => void;
  onSignOut: () => void;
}

function formatResetDuration(resetAt: number): string {
  if (!resetAt) return '';
  const diffMin = Math.max(1, Math.ceil((resetAt - Date.now()) / 60000));
  if (diffMin >= 60) {
    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${diffMin}m`;
}

export function AuthModal({
  copy: t,
  statusLabel,
  open,
  authStatus,
  rateLimit,
  onClose,
  onStartAuth,
  onSignOut
}: AuthModalProps) {
  const [scope, setScope] = useState<'' | 'repo'>('');

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
              <GitHubIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 id="auth-modal-title" className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {t.title}
              </h2>
              <p
                className={`text-xs ${
                  authStatus.status === 'success'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : authStatus.status === 'danger'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {statusLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live GitHub API Quota */}
        {rateLimit && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs dark:border-neutral-800 dark:bg-[#0d0d0d]">
            <span className="text-neutral-500 dark:text-neutral-400">{t.quotaLabel}</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">
              <strong>{rateLimit.remaining.toLocaleString()}</strong> / {rateLimit.limit.toLocaleString()} {t.left}
              {rateLimit.resetAt > Date.now() && (
                <span className="ml-1.5 text-neutral-400 dark:text-neutral-500">
                  ({formatResetDuration(rateLimit.resetAt)} · {t.resetsIn})
                </span>
              )}
            </span>
          </div>
        )}

        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {t.scopeHeading}
          </p>
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
              scope === ''
                ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-400 dark:bg-neutral-900'
                : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'
            }`}
          >
            <input
              type="radio"
              name="gh-scope"
              checked={scope === ''}
              onChange={() => setScope('')}
              className="mt-0.5 accent-neutral-900 dark:accent-neutral-100"
            />
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {t.publicTitle}
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {t.publicDesc}
              </div>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
              scope === 'repo'
                ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-400 dark:bg-neutral-900'
                : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'
            }`}
          >
            <input
              type="radio"
              name="gh-scope"
              checked={scope === 'repo'}
              onChange={() => setScope('repo')}
              className="mt-0.5 accent-neutral-900 dark:accent-neutral-100"
            />
            <div>
              <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {t.privateTitle}
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {t.privateDesc}
              </div>
            </div>
          </label>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
          <p>
            <strong className="text-neutral-800 dark:text-neutral-200">{t.localFirstLead}</strong>{' '}
            {t.localFirstBody}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            {(authStatus.isAuthed || authStatus.isExpired) && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.signOut}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-200 px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={() => onStartAuth(scope)}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
            >
              <GitHubIcon className="h-4 w-4" />
              {t.continueWithGitHub}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
