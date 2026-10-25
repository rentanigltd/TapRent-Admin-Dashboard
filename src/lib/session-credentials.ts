import { IdentityError, tokenExpiry } from './auth-contract';

export const ACCESS_TOKEN_KEY = 'admin_access_token';
export const SESSION_CREDENTIALS_KEY = 'admin_session_credentials';
export const SESSION_EPOCH_KEY = 'admin_session_epoch';
export const SESSION_STORAGE_KEYS = [ACCESS_TOKEN_KEY, SESSION_CREDENTIALS_KEY, SESSION_EPOCH_KEY];
export type SessionStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export interface Credentials {
  token: string;
  refreshToken?: string;
  userId?: string;
  expiresAt?: number;
  refreshBlocked?: boolean;
}
export interface StoredSession {
  snapshot: string;
  epoch: string | null;
  credentials: Credentials | null;
}

export class SessionChanged extends Error {
  constructor() { super('The active session changed.'); }
}

/** Credentials are never an authorization decision; every reader must validate a profile. */
export class CredentialStore {
  constructor(private readonly storage: () => SessionStorage) {}

  snapshot() {
    const store = this.storage();
    return JSON.stringify([store.getItem(SESSION_EPOCH_KEY), store.getItem(SESSION_CREDENTIALS_KEY), store.getItem(ACCESS_TOKEN_KEY)]);
  }

  read(): StoredSession {
    const snapshot = this.snapshot();
    const [epoch, raw, token] = JSON.parse(snapshot) as [string | null, string | null, string | null];
    if (!raw) {
      // A logout tombstone prevents a late legacy write from reviving a signed-out session.
      return { snapshot, epoch, credentials: !epoch && token ? { token, expiresAt: tokenExpiry(token) } : null };
    }
    let value;
    try { value = JSON.parse(raw); } catch { throw new IdentityError(); }
    if (!value || value.version !== 1 || typeof value.epoch !== 'string') throw new IdentityError();
    if (value.epoch !== epoch || value.token !== token) return { snapshot, epoch, credentials: null };
    if (typeof token !== 'string' || !token.trim()
      || typeof value.userId !== 'string' || !value.userId.trim()
      || !Number.isSafeInteger(value.expiresAt)
      || (value.refreshToken !== undefined && (typeof value.refreshToken !== 'string' || !value.refreshToken.trim()))
      || typeof value.refreshBlocked !== 'boolean') throw new IdentityError();
    return { snapshot, epoch, credentials: {
      token, userId: value.userId, refreshToken: value.refreshToken,
      expiresAt: value.expiresAt, refreshBlocked: value.refreshBlocked,
    } };
  }

  clear() {
    const store = this.storage();
    // This non-secret marker remains after logout and invalidates all previous writers.
    const epoch = crypto.randomUUID();
    let failed = false;
    try { store.setItem(SESSION_EPOCH_KEY, epoch); } catch { failed = true; }
    // Quota/write failure must not prevent removal of the old credentials.
    for (const key of [SESSION_CREDENTIALS_KEY, ACCESS_TOKEN_KEY, 'admin_user']) {
      if (!failed && store.getItem(SESSION_EPOCH_KEY) !== epoch) throw new SessionChanged();
      try { store.removeItem(key); } catch { failed = true; }
    }
    if (failed) throw new Error('Session storage is unavailable.');
    const cleared = this.read();
    if (cleared.epoch !== epoch || cleared.credentials !== null) throw new SessionChanged();
    return cleared;
  }

  save(credentials: Credentials, expected: StoredSession): StoredSession {
    if (this.snapshot() !== expected.snapshot) throw new SessionChanged();
    const store = this.storage();
    if (expected.epoch === null) {
      // Existing access-only T1 sessions remain access-only until a documented login.
      store.setItem(ACCESS_TOKEN_KEY, credentials.token);
    } else {
      store.setItem(SESSION_CREDENTIALS_KEY, JSON.stringify({
        version: 1, epoch: expected.epoch, revision: crypto.randomUUID(),
        ...credentials, refreshBlocked: credentials.refreshBlocked ?? false,
      }));
      if (store.getItem(SESSION_EPOCH_KEY) !== expected.epoch) throw new SessionChanged();
      store.setItem(ACCESS_TOKEN_KEY, credentials.token);
    }
    const saved = this.read();
    if (saved.epoch !== expected.epoch || saved.credentials?.token !== credentials.token) throw new SessionChanged();
    return saved;
  }
}

export function supportsSessionLock() {
  return typeof navigator !== 'undefined' && !!navigator.locks;
}

export async function withSessionLock<T>(operation: () => Promise<T>, signal: AbortSignal): Promise<T> {
  if (!supportsSessionLock()) return operation(); // Access validation works; refresh is separately disabled.
  return navigator.locks.request('renta-admin-session', { signal }, operation);
}
