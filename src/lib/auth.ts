import type { AuthInfo, AuthStatus, RateLimitInfo } from './types';

const AUTH_CLIENT_ID = 'b377427312560921a071';
const AUTH_REDIRECT_URI = 'https://downgit.evecalm.com/auth.html';
export const AUTH_MODAL_EVENT = 'downgit:open-auth-modal';
export const AUTH_STATUS_EVENT = 'downgit:auth-status';

export function requestOpenAuthModal(source = 'tool'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_MODAL_EVENT, { detail: { source } }));
  }
}

export function notifyAuthStatus(kind: 'auth_success' | 'signed_out'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_STATUS_EVENT, { detail: { kind } }));
  }
}

export function extractRateLimitFromHeaders(headers: Headers): RateLimitInfo | undefined {
  const limitRaw = headers.get('X-RateLimit-Limit');
  const remainingRaw = headers.get('X-RateLimit-Remaining');
  const resetRaw = headers.get('X-RateLimit-Reset');
  if (limitRaw == null || remainingRaw == null) return undefined;
  const limit = Number(limitRaw);
  const remaining = Number(remainingRaw);
  const resetAt = resetRaw ? Number(resetRaw) * 1000 : 0;
  if (Number.isNaN(limit) || Number.isNaN(remaining)) return undefined;
  return { limit, remaining, resetAt };
}

export function getRandomState(): string {
  const key = 'sunny-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  try {
    localStorage.setItem('gh-salt', key);
  } catch {
    // ignore storage errors
  }
  return key;
}

export function getGithubAuthUrl(scope: '' | 'repo'): string {
  const params = new URLSearchParams({
    client_id: AUTH_CLIENT_ID,
    redirect_uri: AUTH_REDIRECT_URI,
    scope,
    state: getRandomState()
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export function saveAuthReturnUrl(url?: string): void {
  try {
    sessionStorage.setItem('gh-auth-return-url', url || window.location.href);
  } catch {
    // ignore storage errors
  }
}

export function consumeAuthSuccessFlag(): boolean {
  try {
    if (sessionStorage.getItem('gh-auth-just-succeeded') === '1') {
      sessionStorage.removeItem('gh-auth-just-succeeded');
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function clearAccessInfo(): void {
  try {
    localStorage.removeItem('gh-acc');
  } catch {
    // ignore
  }
}

export function getAccessInfo(): AuthInfo | null {
  try {
    const acc = localStorage.getItem('gh-acc');
    if (!acc) return null;
    return JSON.parse(atob(acc)) as AuthInfo;
  } catch {
    clearAccessInfo();
    return null;
  }
}

export function getAccessToken(): string {
  return getAccessInfo()?.access_token || '';
}

export async function getCurrentUser(): Promise<AuthStatus> {
  const acc = getAccessInfo();
  if (!acc?.access_token) {
    return { status: 'info', message: 'Not connected', isAuthed: false };
  }

  try {
    const res = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${acc.access_token}`
      }
    });
    const rateLimit = extractRateLimitFromHeaders(res.headers);
    if (res.status === 401 || res.status === 403) {
      return {
        status: 'danger',
        message: 'Auth expired',
        isAuthed: false,
        isExpired: true,
        rateLimit
      };
    }
    if (!res.ok) {
      return { status: 'danger', message: 'Auth check failed', isAuthed: false, rateLimit };
    }
    const user = (await res.json()) as { login?: string };
    const hasPrivateScope = Boolean(acc.scope && acc.scope.includes('repo'));
    return {
      status: 'success',
      message: `${user.login || 'Connected'} (${hasPrivateScope ? 'public + private' : 'public only'})`,
      isAuthed: true,
      login: user.login,
      hasPrivateScope,
      rateLimit
    };
  } catch {
    return { status: 'danger', message: 'Network error', isAuthed: false };
  }
}
