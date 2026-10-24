import { ApiError } from "./api-error";
import { IdentityError, parseAdminLogin, parseAdminProfile, tokenExpiry } from "./auth-contract";
import type { AdminIdentity } from "./auth-contract";
import type { AdminAccess } from "./api-client";
import type { LoginPayload } from "../types/auth";

export const ACCESS_TOKEN_KEY = "admin_access_token";
export type SessionStatus = "checking" | "authenticated" | "anonymous" | "denied" | "expired" | "error";
export interface SessionState {
  status: SessionStatus;
  user: AdminIdentity | null;
  key: string | null;
  message: string;
  canRetry: boolean;
}
export const INITIAL_SESSION: SessionState = {
  status: "checking", user: null, key: null, message: "Checking your administrator session…", canRetry: false,
};
interface Dependencies {
  storage: () => Pick<Storage, "getItem" | "setItem" | "removeItem">;
  login: (payload: LoginPayload, signal: AbortSignal) => Promise<unknown>;
  profile: (token: string, signal: AbortSignal) => Promise<unknown>;
  clearCache: () => void;
}
interface Candidate { token: string; storedToken: string | null; userId?: string; expiresAt?: number }

/** Generations prevent stale validation, requests, or logout from affecting another identity. */
export class AdminSession {
  private state = INITIAL_SESSION;
  private listeners = new Set<() => void>();
  private generation = 0;
  private controller = new AbortController();
  private candidate: Candidate | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly deps: Dependencies;

  constructor(deps: Dependencies) { this.deps = deps; }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private publish(status: SessionStatus, message: string, user: AdminIdentity | null = null) {
    this.state = { status, message, user, key: user ? `${this.generation}:${user.id}` : null, canRetry: status === "error" && this.candidate !== null };
    this.listeners.forEach(listener => listener());
  }
  private begin() {
    this.generation++;
    this.controller.abort();
    this.controller = new AbortController();
    clearTimeout(this.expiryTimer);
    this.publish("checking", INITIAL_SESSION.message);
    this.deps.clearCache();
    return this.generation;
  }
  private removeCredentials() {
    try {
      this.deps.storage().removeItem(ACCESS_TOKEN_KEY);
      this.deps.storage().removeItem("admin_user");
    } catch { /* Access stays denied if browser storage is unavailable. */ }
  }
  private deny(status: "denied" | "expired" | "anonymous", message: string) {
    this.begin();
    this.candidate = null;
    this.removeCredentials();
    this.publish(status, message);
  }
  private failure(error: unknown) {
    if (this.candidate) {
      try {
        if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== this.candidate.storedToken) {
          void this.restore();
          return;
        }
      } catch { /* Fall through to the unavailable state. */ }
    }
    if (error instanceof ApiError && error.status === 401) {
      this.deny("expired", "Your session has expired or was rejected. Please sign in again.");
    } else if (error instanceof IdentityError || (error instanceof ApiError && error.status < 500 && error.status !== 429 && error.status !== 408)) {
      this.deny("denied", "Access denied. The server did not establish an active administrator identity.");
    } else {
      this.publish("error", "Unable to check your session right now. Check your connection and try again.");
    }
  }
  restore = async (): Promise<boolean> => {
    const generation = this.begin();
    this.candidate = null;
    try {
      const token = this.deps.storage().getItem(ACCESS_TOKEN_KEY);
      // Never read or deserialize admin_user.
      this.deps.storage().removeItem("admin_user");
      if (!token) {
        this.publish("anonymous", "Sign in to access the administrator portal.");
        return false;
      }
      this.candidate = { token, storedToken: token, expiresAt: tokenExpiry(token) };
      return await this.validate(generation, token);
    } catch (error) {
      if (generation === this.generation) this.failure(error);
      return false;
    }
  };
  login = async (payload: LoginPayload): Promise<boolean> => {
    const generation = this.begin();
    this.candidate = null;
    this.removeCredentials();
    let storageToken: string | null | undefined;
    try {
      storageToken = this.deps.storage().getItem(ACCESS_TOKEN_KEY);
      const signal = AbortSignal.any([this.controller.signal, AbortSignal.timeout(15_000)]);
      const result = await this.deps.login(payload, signal);
      if (generation !== this.generation) return false;
      if (signal.aborted) throw new Error("Sign-in timed out.");
      if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== storageToken) return this.restore();
      const login = parseAdminLogin(result);
      const exp = tokenExpiry(login.token);
      this.candidate = { ...login, storedToken: storageToken, expiresAt: exp === undefined ? login.expiresAt : Math.min(exp, login.expiresAt) };
      return await this.validate(generation, storageToken);
    } catch (error) {
      if (generation === this.generation) {
        try {
          if (storageToken !== undefined && this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== storageToken) {
            void this.restore();
            return false;
          }
        } catch { /* Storage failure is handled as unavailable below. */ }
        if (error instanceof ApiError && error.status === 401 && !this.candidate) {
          this.publish("anonymous", "The email or password was not accepted.");
        } else this.failure(error);
      }
      return false;
    }
  };
  private async validate(generation: number, storageToken: string | null): Promise<boolean> {
    const candidate = this.candidate;
    if (!candidate) return false;
    if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== storageToken) return this.restore();
    if (candidate.expiresAt !== undefined && candidate.expiresAt <= Date.now()) {
      this.deny("expired", "Your session has expired. Please sign in again.");
      return false;
    }
    const signal = AbortSignal.any([this.controller.signal, AbortSignal.timeout(15_000)]);
    const response = await this.deps.profile(candidate.token, signal);
    if (generation !== this.generation || signal.aborted) {
      if (generation === this.generation) this.failure(new Error("Session check timed out."));
      return false;
    }
    // Covers cross-tab changes before their storage event has been delivered.
    if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== storageToken) return this.restore();
    const user = parseAdminProfile(response, candidate.userId);
    if (candidate.expiresAt !== undefined && candidate.expiresAt <= Date.now()) {
      this.deny("expired", "Your session has expired. Please sign in again.");
      return false;
    }
    this.deps.storage().setItem(ACCESS_TOKEN_KEY, candidate.token);
    candidate.storedToken = candidate.token;
    this.publish("authenticated", "", user);
    if (candidate.expiresAt !== undefined) {
      const expire = () => {
        if (generation !== this.generation) return;
        const remaining = candidate.expiresAt! - Date.now();
        if (remaining <= 0) this.deny("expired", "Your session has expired. Please sign in again.");
        else this.expiryTimer = setTimeout(expire, Math.min(remaining, 2_147_483_647));
      };
      expire();
    }
    return this.state.status === "authenticated";
  }
  retry = async (): Promise<boolean> => {
    if (!this.candidate) return this.restore();
    const generation = this.begin();
    try { return await this.validate(generation, this.candidate.storedToken); }
    catch (error) {
      if (generation === this.generation) this.failure(error);
      return false;
    }
  };
  logout = () => this.deny("anonymous", "You have signed out. Sign in to continue.");
  stop = () => { this.begin(); this.candidate = null; };
  access = (): AdminAccess => {
    const candidate = this.candidate;
    if (candidate?.expiresAt !== undefined && candidate.expiresAt <= Date.now()) this.deny("expired", "Your session has expired. Please sign in again.");
    if (this.state.status !== "authenticated" || !candidate || !this.state.key) throw new ApiError("Validate your administrator session first.", 401);
    if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== candidate.token) {
      void this.restore();
      throw new DOMException("The session changed.", "AbortError");
    }
    const generation = this.generation;
    return {
      key: this.state.key, token: candidate.token, signal: this.controller.signal,
      isCurrent: () => {
        if (generation !== this.generation || this.state.status !== "authenticated") return false;
        if (candidate.expiresAt !== undefined && candidate.expiresAt <= Date.now()) {
          this.deny("expired", "Your session has expired. Please sign in again.");
          return false;
        }
        if (this.deps.storage().getItem(ACCESS_TOKEN_KEY) !== candidate.token) {
          void this.restore();
          return false;
        }
        return true;
      },
      reject: status => {
        if (generation !== this.generation) return;
        this.deny(status === 401 ? "expired" : "denied", status === 401 ? "Your session has expired or was rejected. Please sign in again." : "Access denied. Your session is no longer authorized for this administrator action.");
      },
    };
  };
}
