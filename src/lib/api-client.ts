import { ApiError } from "./api-error";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
export interface AdminAccess {
  key: string;
  token: string;
  signal: AbortSignal;
  isCurrent: () => boolean;
  reject: (status: number) => void;
}
let accessProvider: (() => AdminAccess) | null = null;

/** Installed by AuthProvider; absence always denies protected requests. */
export function bindAdminAccess(provider: () => AdminAccess) {
  accessProvider = provider;
  return () => { if (accessProvider === provider) accessProvider = null; };
}
export function requireAdminAccess(expectedKey?: string | null): AdminAccess {
  if (!accessProvider) throw new ApiError("Validate your administrator session first.", 401);
  const access = accessProvider();
  if (expectedKey !== undefined && expectedKey !== access.key) throw new DOMException("The session changed.", "AbortError");
  return access;
}

/** Auth requests supply the candidate token explicitly, never from cached user data. */
export async function apiFetch<T>(endpoint: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  if (url.startsWith("/")) {
    const origin = typeof window !== "undefined" ? window.location.origin : `http://127.0.0.1:${process.env.PORT || "3000"}`;
    url = `${origin}${url}`;
  }
  const res = await fetch(url, { ...options, headers, cache: "no-store" });
  let data: unknown;
  try { data = await res.json(); }
  catch (error) {
    // An interrupted body is a transport failure, not an invalid identity contract.
    if (res.ok && !(error instanceof SyntaxError)) throw error;
    throw new ApiError("The server returned an unreadable response.", res.status);
  }
  const envelope = data && typeof data === "object" ? data as Record<string, unknown> : {};
  if (!res.ok || envelope.success === false) {
    const lifecycle = endpoint === '/auth/refresh' || endpoint === '/auth/logout';
    const message = lifecycle ? 'The session request could not be completed.' : typeof envelope.error === "string" ? envelope.error : typeof envelope.message === "string" ? envelope.message : "The request could not be completed.";
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export async function adminFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const access = requireAdminAccess();
  const signal = options.signal ? AbortSignal.any([access.signal, options.signal]) : access.signal;
  try {
    const data = await apiFetch<T>(endpoint, { ...options, signal }, access.token);
    if (signal.aborted || !access.isCurrent()) throw new DOMException("The session changed.", "AbortError");
    return data;
  } catch (error) {
    // A late failure from account A must not invalidate account B.
    if (signal.aborted || !access.isCurrent()) throw new DOMException("The session changed.", "AbortError");
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      access.reject(error.status);
      throw new ApiError(error.status === 401 ? 'Your administrator session must be validated again.' : 'Administrator access was denied.', error.status);
    }
    throw error;
  }
}
