import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { getLocalePath, type Locale } from '../i18n/config';
import type { ClientAppCopy } from '../i18n/types';
import { trackEvent } from '../lib/analytics';
import {
  AUTH_MODAL_EVENT,
  clearAccessInfo,
  consumeAuthSuccessFlag,
  getCurrentUser,
  getGithubAuthUrl,
  notifyAuthStatus,
  saveAuthReturnUrl
} from '../lib/auth';
import { clearGitHubCaches, fetchRateLimitStatus, subscribeRateLimit } from '../lib/github';
import type { AuthStatus, RateLimitInfo } from '../lib/types';
import { GitHubIcon } from './GitHubIcon';

const AuthModal = lazy(() => import('./AuthModal').then((m) => ({ default: m.AuthModal })));

export interface HeaderAuthCopy {
  githubAuth: string;
  popover: ClientAppCopy['popover'];
  authModal: ClientAppCopy['authModal'];
  ui: Pick<
    ClientAppCopy['ui'],
    | 'checking'
    | 'notConnected'
    | 'authExpired'
    | 'authCheckFailed'
    | 'networkError'
    | 'publicOnly'
    | 'publicAndPrivate'
  >;
}

interface HeaderAuthWidgetProps {
  locale: Locale;
  copy: HeaderAuthCopy;
}

function getAuthStatusLabel(status: AuthStatus, ui: HeaderAuthCopy['ui']): string {
  if (status.status === 'loading') return ui.checking;
  if (status.isExpired) return ui.authExpired;
  if (status.isAuthed) {
    const scopeText = status.hasPrivateScope ? ui.publicAndPrivate : ui.publicOnly;
    return `${status.login || 'GitHub'} (${scopeText})`;
  }
  if (status.status === 'danger') {
    return status.message === 'Network error' ? ui.networkError : ui.authCheckFailed;
  }
  return ui.notConnected;
}

export function HeaderAuthWidget({ locale, copy }: HeaderAuthWidgetProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    status: 'loading',
    message: copy.ui.checking,
    isAuthed: false
  });
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const openAuthModal = (source: string) => {
    trackEvent('auth_modal_open', { source });
    setAuthModalOpen(true);
  };

  useEffect(() => {
    const unsubscribe = subscribeRateLimit((info) => {
      setRateLimit(info);
    });

    getCurrentUser().then((status) => {
      setAuthStatus(status);
      if (status.rateLimit) {
        setRateLimit(status.rateLimit);
      } else {
        fetchRateLimitStatus();
      }
    });

    if (consumeAuthSuccessFlag()) {
      trackEvent('auth_success');
      notifyAuthStatus('auth_success');
    }

    const onOpenModal = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string }>).detail;
      openAuthModal(detail?.source || 'tool');
    };
    window.addEventListener(AUTH_MODAL_EVENT, onOpenModal);

    return () => {
      unsubscribe();
      window.removeEventListener(AUTH_MODAL_EVENT, onOpenModal);
    };
  }, []);

  const handleStartAuth = (scope: '' | 'repo') => {
    saveAuthReturnUrl(window.location.href);
    window.location.href = getGithubAuthUrl(scope);
  };

  const handleSignOut = () => {
    clearAccessInfo();
    clearGitHubCaches();
    setAuthStatus({ status: 'info', message: copy.ui.notConnected, isAuthed: false });
    fetchRateLimitStatus();
    setAuthModalOpen(false);
    notifyAuthStatus('signed_out');
  };

  const rateLimitResetText = useMemo(() => {
    if (!rateLimit?.resetAt || rateLimit.resetAt <= Date.now()) return null;
    const mins = Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 60000));
    return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
  }, [rateLimit]);

  const rateLimitPct =
    rateLimit && rateLimit.limit > 0
      ? Math.min(100, Math.round((rateLimit.remaining / rateLimit.limit) * 100))
      : 0;

  const authStatusLabel = getAuthStatusLabel(authStatus, copy.ui);
  const pop = copy.popover;

  return (
    <>
      <div className="group relative">
        <button
          type="button"
          onClick={() => openAuthModal('subpage_header')}
          aria-describedby="github-auth-popover"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          <GitHubIcon className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{copy.githubAuth}</span>
          {rateLimit && (
            <span
              className={`font-mono text-[11px] tabular-nums ${
                rateLimit.remaining <= 10
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-neutral-400 dark:text-neutral-500'
              }`}
            >
              {rateLimit.remaining.toLocaleString()}/{rateLimit.limit.toLocaleString()}
            </span>
          )}
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              authStatus.status === 'success'
                ? 'bg-emerald-500'
                : authStatus.status === 'danger'
                ? 'bg-rose-500'
                : 'bg-neutral-300 dark:bg-neutral-600'
            }`}
          />
        </button>

        {!authModalOpen && (
          <div
            id="github-auth-popover"
            className="pointer-events-none absolute right-0 top-full z-40 hidden w-72 pt-2 opacity-0 transition-opacity duration-150 sm:block sm:group-hover:pointer-events-auto sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:opacity-100"
          >
            <div className="rounded-xl border border-neutral-200 bg-white p-3.5 text-left shadow-lg dark:border-neutral-800 dark:bg-[#141414]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {authStatus.isAuthed ? pop.connected : pop.quotaTitle}
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                    authStatus.isAuthed
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                  }`}
                >
                  {authStatus.isAuthed ? pop.authedTier : pop.freeTier}
                </span>
              </div>

              {rateLimit ? (
                <div className="mt-2.5">
                  <div className="flex items-baseline justify-between text-[11px]">
                    <span className="text-neutral-500 dark:text-neutral-400">{pop.remaining}</span>
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        rateLimit.remaining <= 10
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-neutral-900 dark:text-neutral-100'
                      }`}
                    >
                      {rateLimit.remaining.toLocaleString()} / {rateLimit.limit.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        rateLimit.remaining <= 10
                          ? 'bg-amber-500'
                          : authStatus.isAuthed
                          ? 'bg-emerald-500'
                          : 'bg-neutral-900 dark:bg-neutral-200'
                      }`}
                      style={{ width: `${Math.max(2, rateLimitPct)}%` }}
                    />
                  </div>
                  {rateLimitResetText && (
                    <p className="mt-1 text-[11px] text-neutral-400 dark:text-neutral-500">
                      {pop.resetsIn} {rateLimitResetText}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-neutral-400 dark:text-neutral-500">
                  {pop.checking}
                </p>
              )}

              <div className="mt-2.5 border-t border-neutral-100 pt-2.5 text-[11px] leading-relaxed text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                {authStatus.isAuthed ? (
                  <p>
                    {pop.authedHintPrefix}{' '}
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      {authStatusLabel}
                    </span>
                    . {pop.authedHintSuffix}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p>{pop.unauthedHint}</p>
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">
                      {pop.unauthedUpgrade}
                    </p>
                  </div>
                )}

                {authStatus.isAuthed ? (
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openAuthModal('header_popover_manage')}
                      className="flex-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-center text-[11px] font-medium text-neutral-800 transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-600 dark:hover:bg-neutral-800"
                    >
                      {copy.authModal.title}
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 dark:border-neutral-700 dark:text-rose-400 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/30"
                    >
                      {copy.authModal.signOut}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal('header_popover')}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-white"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    {copy.authModal.continueWithGitHub}
                  </button>
                )}

                <a
                  href={getLocalePath(locale, '/guides/github-api-rate-limit/')}
                  className="mt-2 inline-block font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-2 transition hover:text-neutral-950 hover:decoration-neutral-900 dark:text-neutral-300 dark:decoration-neutral-700 dark:hover:text-white dark:hover:decoration-neutral-300"
                >
                  {pop.rateLimitGuideLink}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            copy={copy.authModal}
            statusLabel={authStatusLabel}
            open={authModalOpen}
            authStatus={authStatus}
            rateLimit={rateLimit}
            onClose={() => setAuthModalOpen(false)}
            onStartAuth={handleStartAuth}
            onSignOut={handleSignOut}
          />
        </Suspense>
      )}
    </>
  );
}
