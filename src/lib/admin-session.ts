import { ApiError } from './api-error';
import { confirmsLogout, IdentityError, parseAdminLogin, parseAdminProfile, parseAdminRefresh, tokenExpiry } from './auth-contract';
import { CredentialStore, SessionChanged } from './session-credentials';
import type { Credentials, SessionStorage, StoredSession } from './session-credentials';
import type { AdminIdentity } from './auth-contract';
import type { AdminAccess } from './api-client';
import type { LoginPayload } from '../types/auth';

export { ACCESS_TOKEN_KEY } from './session-credentials';
export type SessionStatus = 'checking' | 'authenticated' | 'anonymous' | 'denied' | 'expired' | 'error';
export type LogoutResult = 'confirmed' | 'unconfirmed' | 'not_attempted';
export interface SessionState {
  status: SessionStatus;
  user: AdminIdentity | null;
  key: string | null;
  message: string;
  canRetry: boolean;
}
export const INITIAL_SESSION: SessionState = {
  status: 'checking', user: null, key: null, message: 'Checking your administrator session…', canRetry: false,
};
interface Dependencies {
  storage: () => SessionStorage;
  login: (payload: LoginPayload, signal: AbortSignal) => Promise<unknown>;
  profile: (token: string, signal: AbortSignal) => Promise<unknown>;
  refresh?: (refreshToken: string, accessToken: string, signal: AbortSignal) => Promise<unknown>;
  logout?: (refreshToken: string, accessToken: string, signal: AbortSignal) => Promise<unknown>;
  withLock?: <T>(operation: () => Promise<T>, signal: AbortSignal) => Promise<T>;
  canRefresh?: () => boolean;
  clearCache: () => void;
}
interface Candidate { credentials: Credentials; stored: StoredSession }

/** No response from an earlier generation/epoch may authorize or overwrite a newer session. */
export class AdminSession {
  private state = INITIAL_SESSION;
  private listeners = new Set<() => void>();
  private generation = 0;
  private controller = new AbortController();
  private candidate: Candidate | null = null;
  private flight: Promise<boolean> | null = null;
  private operationSnapshot: string | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly store: CredentialStore;

  constructor(private readonly deps: Dependencies) { this.store = new CredentialStore(deps.storage); }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private publish(status: SessionStatus, message: string, user: AdminIdentity | null = null) {
    this.state = { status, message, user, key: user ? `${this.generation}:${user.id}` : null, canRetry: status === 'error' && this.candidate !== null };
    this.listeners.forEach(listener => listener());
  }
  private begin() {
    this.generation++;
    this.controller.abort();
    this.controller = new AbortController();
    this.flight = null;
    clearTimeout(this.expiryTimer);
    this.publish('checking', INITIAL_SESSION.message);
    this.deps.clearCache();
    return this.generation;
  }
  private clearCredentials() {
    try { return this.store.clear(); }
    catch { return null; } // Storage failure cannot preserve in-memory authority.
  }
  private deny(status: 'denied' | 'expired' | 'anonymous', message: string) {
    this.begin();
    this.candidate = null;
    this.clearCredentials();
    this.publish(status, message);
  }
  private current(generation: number, stored = this.candidate?.stored) {
    if (generation !== this.generation) return false;
    if (stored && this.store.snapshot() !== stored.snapshot) throw new SessionChanged();
    return true;
  }
  private failure(error: unknown) {
    if (error instanceof SessionChanged) { void this.restore(); return; }
    if (this.candidate && this.store.snapshot() !== this.candidate.stored.snapshot) { void this.restore(); return; }
    if (error instanceof ApiError && error.status === 401) {
      this.deny('expired', 'Your session has expired or was rejected. Please sign in again.');
    } else if (error instanceof IdentityError || (error instanceof ApiError && error.status < 500 && ![408, 429].includes(error.status))) {
      this.deny('denied', 'Access denied. The server did not establish an active administrator identity.');
    } else {
      this.publish('error', 'Unable to check or renew your session right now. Check your connection and try again.');
    }
  }
  private signal() { return AbortSignal.any([this.controller.signal, AbortSignal.timeout(15_000)]); }
  private locked<T>(operation: () => Promise<T>, signal: AbortSignal): Promise<T> {
    const bounded = AbortSignal.any([signal, AbortSignal.timeout(40_000)]);
    return this.deps.withLock ? this.deps.withLock(operation, bounded) : operation();
  }
  private run(operation: (generation: number) => Promise<boolean>) {
    const generation = this.begin();
    const promise = (async () => operation(generation))().catch(error => {
      if (generation === this.generation) {
        try { this.failure(error); }
        catch { this.publish('error', 'Browser session storage is unavailable. Please sign in again.'); }
      }
      return false;
    });
    this.flight = promise;
    void promise.finally(() => { if (this.flight === promise) this.flight = null; });
    return promise;
  }
  private existingFlight() {
    try { return this.flight && this.operationSnapshot === this.store.snapshot() ? this.flight : null; }
    catch { return null; }
  }
  private setCandidate(credentials: Credentials, stored: StoredSession) {
    this.candidate = { credentials, stored };
    this.operationSnapshot = stored.snapshot;
  }
  private save(credentials: Credentials, stored: StoredSession) {
    const saved = this.store.save(credentials, stored);
    this.setCandidate(credentials, saved);
    return saved;
  }
  private normalize(tokens: Credentials): Credentials {
    const exp = tokenExpiry(tokens.token);
    return { ...tokens, expiresAt: exp === undefined ? tokens.expiresAt : Math.min(exp, tokens.expiresAt ?? exp) };
  }

  restore = (): Promise<boolean> => {
    const existing = this.existingFlight();
    if (existing) return existing;
    this.candidate = null;
    return this.run(async generation => {
      this.deps.storage().removeItem('admin_user'); // Never read cached identity objects.
      this.operationSnapshot = this.store.snapshot();
      return this.locked(async () => {
        if (generation !== this.generation) return false;
        const stored = this.store.read();
        if (!stored.credentials) {
          this.candidate = null;
          this.publish('anonymous', 'Sign in to access the administrator portal.');
          return false;
        }
        this.setCandidate(this.normalize(stored.credentials), stored);
        return this.validate(generation, true);
      }, this.controller.signal);
    });
  };

  login = (payload: LoginPayload): Promise<boolean> => {
    this.candidate = null;
    // Invalidate the previous account before submitting credentials for another account.
    const generation = this.begin();
    const cleared = this.clearCredentials();
    this.operationSnapshot = cleared?.snapshot ?? null;
    const promise = (async () => {
      try {
        if (!cleared) throw new Error('Session storage unavailable.');
        const signal = this.signal();
        const result = await this.deps.login(payload, signal);
        if (!this.current(generation, cleared)) return false;
        if (signal.aborted) throw new Error('Sign-in timed out.');
        const credentials = this.normalize(parseAdminLogin(result));
        this.setCandidate(credentials, cleared);
        return await this.locked(() => this.validate(generation, false), this.controller.signal);
      } catch (error) {
        if (generation === this.generation) {
          try {
            if (cleared && this.store.snapshot() !== cleared.snapshot && !this.candidate) throw new SessionChanged();
            if (error instanceof ApiError && error.status === 401 && !this.candidate) this.publish('anonymous', 'The email or password was not accepted.');
            else this.failure(error);
          } catch (storageError) {
            if (storageError instanceof SessionChanged) void this.restore();
            else this.publish('error', 'Browser session storage is unavailable. Please sign in again.');
          }
        }
        return false;
      }
    })();
    this.flight = promise;
    void promise.finally(() => { if (this.flight === promise) this.flight = null; });
    return promise;
  };

  private async validate(generation: number, allowRefresh: boolean): Promise<boolean> {
    const candidate = this.candidate;
    if (!candidate || !this.current(generation, candidate.stored)) return false;
    const credentials = candidate.credentials;
    if (credentials.refreshBlocked) {
      this.publish('error', 'Session renewal was interrupted or unavailable. Retry the session check or sign in again.');
      return false;
    }
    if (credentials.expiresAt !== undefined && credentials.expiresAt <= Date.now()) {
      if (allowRefresh) return this.refreshOnce(generation, false);
      throw new ApiError('Session expired.', 401);
    }
    const signal = this.signal();
    let response;
    try { response = await this.deps.profile(credentials.token, signal); }
    catch (error) {
      if (!this.current(generation, candidate.stored)) return false;
      if (error instanceof ApiError && error.status === 401 && allowRefresh) return this.refreshOnce(generation, false);
      throw error;
    }
    if (!this.current(generation, candidate.stored)) return false;
    if (signal.aborted) throw new Error('Session check timed out.');
    const user = parseAdminProfile(response, credentials.userId);
    if (credentials.expiresAt !== undefined && credentials.expiresAt <= Date.now()) {
      if (allowRefresh) return this.refreshOnce(generation, false);
      throw new ApiError('Session expired.', 401);
    }
    credentials.userId = user.id;
    // A refreshed pair is already durable; a new login is saved only after validation.
    if (candidate.stored.credentials?.token !== credentials.token) this.save(credentials, candidate.stored);
    this.publish('authenticated', '', user);
    this.scheduleExpiry(generation, credentials);
    return true;
  }

  private async refreshOnce(generation: number, explicitRetry: boolean): Promise<boolean> {
    const candidate = this.candidate;
    if (!candidate || !this.current(generation, candidate.stored)) return false;
    const old = candidate.credentials;
    if (!old.refreshToken || !this.deps.refresh) throw new ApiError('Session expired.', 401);
    if (!this.deps.withLock || this.deps.canRefresh?.() === false) {
      this.publish('error', 'This browser cannot safely coordinate session renewal. Please sign in again.');
      return false;
    }
    if (old.refreshBlocked && !explicitRetry) {
      this.publish('error', 'Session renewal was interrupted or unavailable. Retry the session check or sign in again.');
      return false;
    }
    this.publish('checking', 'Renewing your administrator session…');
    // Durable attempt marker: other tabs/reloads cannot automatically replay an uncertain rotation.
    const stored = this.save({ ...old, refreshBlocked: true }, candidate.stored);
    const signal = this.signal();
    const response = await this.deps.refresh(old.refreshToken, old.token, signal);
    if (!this.current(generation, stored)) return false;
    if (signal.aborted) throw new Error('Session renewal timed out.');
    const renewed = this.normalize(parseAdminRefresh(response, old.userId));
    if (renewed.expiresAt !== undefined && renewed.expiresAt <= Date.now()) throw new IdentityError();
    // Retain the returned replacement even when the subsequent profile call is temporarily offline.
    // Storage is only a candidate; it never enables protected UI or queries.
    this.save({ ...renewed, refreshBlocked: false }, stored);
    return this.validate(generation, false); // Never recursively refresh a rejected new token.
  }

  refresh = (explicitRetry = false): Promise<boolean> => {
    const existing = this.existingFlight();
    if (existing) return existing;
    const previous = this.candidate;
    return this.run(generation => this.locked(async () => {
      if (generation !== this.generation) return false;
      const stored = this.store.read();
      if (!stored.credentials) {
        this.candidate = null;
        this.publish('anonymous', 'Sign in to access the administrator portal.');
        return false;
      }
      this.setCandidate(this.normalize(stored.credentials), stored);
      // Another tab may have renewed while we waited for the same origin-wide lock.
      if (previous && previous.stored.snapshot !== stored.snapshot) return this.validate(generation, true);
      return this.refreshOnce(generation, explicitRetry);
    }, this.controller.signal));
  };

  retry = (): Promise<boolean> => {
    const existing = this.existingFlight();
    if (existing) return existing;
    const previous = this.candidate;
    if (!previous) return this.restore();
    if (this.store.snapshot() !== previous.stored.snapshot) return this.restore();
    if (previous.credentials.refreshBlocked) return this.refresh(true);
    return this.run(generation => this.locked(() => this.validate(generation, false), this.controller.signal));
  };

  /**
   * Persists rotated credentials returned by `PATCH /user/password` and re-validates
   * the session through `/user/profile` without weakening fail-closed invariants.
   */
  applyRotatedTokens = (response: unknown): Promise<boolean> => {
    const previous = this.candidate;
    if (!previous || this.state.status !== 'authenticated') return Promise.resolve(false);
    return this.run(generation => this.locked(async () => {
      if (generation !== this.generation) return false;
      const stored = this.store.read();
      if (!stored.credentials) return false;
      const renewed = this.normalize(parseAdminLogin(response));
      if (previous.credentials.userId && renewed.userId !== previous.credentials.userId) {
        throw new IdentityError();
      }
      this.save({ ...renewed, refreshBlocked: false }, stored);
      return this.validate(generation, false);
    }, this.controller.signal));
  };

  logout = (): Promise<LogoutResult> => {
    let credentials: Credentials | null = null;
    try { credentials = this.store.read().credentials; } catch { /* Still sign out locally. */ }
    this.deny('anonymous', 'You have signed out locally.');
    const generation = this.generation;
    let epoch: string | null = null;
    try { epoch = this.store.read().epoch; } catch { /* No credentials are reintroduced. */ }
    if (!credentials?.refreshToken || !this.deps.logout) {
      this.publish('anonymous', 'You have signed out locally. No refresh credential was available for server logout.');
      return Promise.resolve('not_attempted');
    }
    this.publish('anonymous', 'You have signed out locally. Confirming server logout…');
    // Independent timeout: cancelling protected work or signing in again cannot retarget revocation.
    return this.deps.logout(credentials.refreshToken, credentials.token, AbortSignal.timeout(15_000))
      .then(response => confirmsLogout(response) ? 'confirmed' as const : 'unconfirmed' as const)
      .catch(() => 'unconfirmed' as const)
      .then(result => {
        try {
          if (generation === this.generation && epoch === this.store.read().epoch) {
            this.publish('anonymous', result === 'confirmed' ? 'You have signed out. Server logout was confirmed.' : 'You have signed out locally. Server logout could not be confirmed.');
          }
        } catch { /* Logout results never restore credentials or access. */ }
        return result;
      });
  };

  stop = () => { this.begin(); this.candidate = null; };
  private scheduleExpiry(generation: number, credentials: Credentials) {
    if (credentials.expiresAt === undefined) return;
    const expire = () => {
      if (generation !== this.generation) return;
      const remaining = credentials.expiresAt! - Date.now();
      if (remaining <= 0) this.expired();
      else this.expiryTimer = setTimeout(expire, Math.min(remaining, 2_147_483_647));
    };
    expire();
  }
  private expired() {
    if (this.candidate?.credentials.refreshToken && this.deps.refresh) void this.refresh();
    else this.deny('expired', 'Your session has expired. Please sign in again.');
  }
  access = (): AdminAccess => {
    const candidate = this.candidate;
    if (candidate?.credentials.expiresAt !== undefined && candidate.credentials.expiresAt <= Date.now()) this.expired();
    if (this.state.status !== 'authenticated' || !candidate || !this.state.key) throw new ApiError('Validate your administrator session first.', 401);
    if (this.store.snapshot() !== candidate.stored.snapshot) {
      void this.restore();
      throw new DOMException('The session changed.', 'AbortError');
    }
    const generation = this.generation;
    return {
      key: this.state.key, token: candidate.credentials.token, signal: this.controller.signal,
      isCurrent: () => {
        if (generation !== this.generation || this.state.status !== 'authenticated') return false;
        if (candidate.credentials.expiresAt !== undefined && candidate.credentials.expiresAt <= Date.now()) { this.expired(); return false; }
        if (this.store.snapshot() !== candidate.stored.snapshot) { void this.restore(); return false; }
        return true;
      },
      reject: status => {
        if (generation !== this.generation) return;
        if (status === 401 && candidate.credentials.refreshToken && this.deps.refresh) void this.refresh();
        else this.deny(status === 401 ? 'expired' : 'denied', status === 401 ? 'Your session has expired or was rejected. Please sign in again.' : 'Access denied. Your session is no longer authorized for this administrator action.');
      },
    };
  };
}
