import { adminFetch, apiFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/admin';
import { AuthResponseData, ChangePasswordPayload, LoginPayload, SendOtpPayload, SignupPayload, VerifyOtpPayload } from '@/types/auth';

export const authService = {
  async refresh(refreshToken: string, accessToken: string, signal: AbortSignal): Promise<unknown> {
    return apiFetch('/auth/refresh', {
      method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }), signal,
    }, accessToken);
  },

  async logout(refreshToken: string, accessToken: string, signal: AbortSignal): Promise<unknown> {
    return apiFetch('/auth/logout', {
      method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }), signal, keepalive: true,
    }, accessToken);
  },
  /**
   * Admin Login (POST /auth/login)
   */
  async login(payload: LoginPayload, signal?: AbortSignal): Promise<ApiResponse<AuthResponseData>> {
    return apiFetch<ApiResponse<AuthResponseData>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      signal,
    });
  },

  /**
   * Admin Signup / Registration (POST /auth/register)
   */
  async register(payload: SignupPayload): Promise<ApiResponse<AuthResponseData>> {
    return adminFetch<ApiResponse<AuthResponseData>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: payload.full_name,
        email: payload.email,
        phone_number: payload.phone_number,
        password: payload.password,
        confirm_password: payload.confirm_password || payload.password,
        role: payload.role || 'admin',
      }),
    });
  },

  /**
   * Send Phone/Email OTP (POST /auth/phone/send-otp)
   */
  async sendOtp(payload: SendOtpPayload): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>('/auth/phone/send-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Verify Phone/Email OTP (POST /auth/phone/verify-otp)
   */
  async verifyOtp(payload: VerifyOtpPayload): Promise<ApiResponse<AuthResponseData>> {
    return adminFetch<ApiResponse<AuthResponseData>>('/auth/phone/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Change Password (PATCH /user/password) — available to all authenticated staff roles
   */
  async changePassword(payload: ChangePasswordPayload): Promise<ApiResponse<AuthResponseData>> {
    return adminFetch<ApiResponse<AuthResponseData>>('/user/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Validate a candidate token through the documented profile endpoint.
   */
  async getProfile(token: string, signal?: AbortSignal): Promise<unknown> {
    return apiFetch<unknown>('/user/profile', { signal }, token);
  },
};
