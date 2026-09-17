import { adminFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/admin';
import { AuthResponseData, LoginPayload, SendOtpPayload, SignupPayload, VerifyOtpPayload } from '@/types/auth';

export const authService = {
  /**
   * Admin Login (POST /auth/login)
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthResponseData>> {
    return adminFetch<ApiResponse<AuthResponseData>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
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
   * Get Current Admin Profile (GET /auth/me)
   */
  async getMe(): Promise<ApiResponse<AuthResponseData['user']>> {
    return adminFetch<ApiResponse<AuthResponseData['user']>>('/auth/me');
  },
};
