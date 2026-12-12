export const PORTAL_STAFF_ROLES = ["admin", "accountant", "legal_practitioner", "customer_support"] as const;
export type PortalStaffRole = (typeof PORTAL_STAFF_ROLES)[number];

export function isPortalStaffRole(value: unknown): value is PortalStaffRole {
  return typeof value === "string" && (PORTAL_STAFF_ROLES as readonly string[]).includes(value);
}

export interface AdminIdentity {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: PortalStaffRole;
  is_phone_verified: boolean;
  is_email_verified: boolean;
  must_change_password?: boolean;
}

export class IdentityError extends Error {
  constructor() { super("The server response did not establish authorized staff portal access."); this.name = "IdentityError"; }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new IdentityError();
  return value as Record<string, unknown>;
}
function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new IdentityError();
  return value;
}
function data(response: unknown) {
  const envelope = record(response);
  if (envelope.success !== true) throw new IdentityError();
  return record(envelope.data);
}

export function parseAdminLogin(response: unknown) {
  const result = data(response);
  const user = record(result.user);
  if (!isPortalStaffRole(user.role)) throw new IdentityError();
  if (typeof result.expires_at !== "number" || result.expires_at <= 0 || !Number.isSafeInteger(result.expires_at * 1000)) throw new IdentityError();
  const refreshToken = result.refresh_token === undefined ? undefined : text(result.refresh_token);
  return { token: text(result.access_token), refreshToken, userId: text(user.id), expiresAt: result.expires_at * 1000 };
}

export function parseAdminRefresh(response: unknown, expectedUserId?: string) {
  const tokens = parseAdminLogin(response);
  if (!tokens.refreshToken || (expectedUserId && tokens.userId !== expectedUserId)) throw new IdentityError();
  return tokens;
}

export function confirmsLogout(response: unknown): boolean {
  return !!response && typeof response === 'object' && !Array.isArray(response)
    && (response as Record<string, unknown>).success === true;
}

export function parseAdminProfile(response: unknown, expectedUserId?: string): AdminIdentity {
  const profile = data(response);
  // Never fall back to login role, cached user data, personas, or JWT role claims.
  if (!isPortalStaffRole(profile.active_role)) throw new IdentityError();
  if (profile.role !== undefined && profile.role !== profile.active_role) throw new IdentityError();
  const id = text(profile.id);
  if (expectedUserId && id !== expectedUserId) throw new IdentityError();
  if (typeof profile.is_phone_verified !== "boolean" || typeof profile.is_email_verified !== "boolean") throw new IdentityError();
  const mustChangePassword = typeof profile.must_change_password === "boolean" ? profile.must_change_password : undefined;
  return {
    id,
    full_name: text(profile.full_name),
    email: text(profile.email),
    phone_number: text(profile.phone_number),
    role: profile.active_role,
    is_phone_verified: profile.is_phone_verified,
    is_email_verified: profile.is_email_verified,
    ...(mustChangePassword !== undefined ? { must_change_password: mustChangePassword } : {}),
  };
}

/** An untrusted exp claim may shorten a session, never authorize or extend one. */
export function tokenExpiry(token: string): number | undefined {
  try {
    const payload = token.split(".")[1];
    if (!payload) return undefined;
    const encoded = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = record(JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "="))));
    return typeof claims.exp === "number" && Number.isSafeInteger(claims.exp * 1000) ? claims.exp * 1000 : undefined;
  } catch { return undefined; }
}
