import { adminFetch } from '@/lib/api-client';
import { ApiResponse } from '@/types/admin';
import { AuthResponseData, LoginPayload, SignupPayload } from '@/types/auth';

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
        ...payload,
        role: payload.role || 'admin',
      }),
    });
  },

  /**
   * Get Current Admin Profile (GET /auth/me)
   */
  async getMe(): Promise<ApiResponse<AuthResponseData['user']>> {
    return adminFetch<ApiResponse<AuthResponseData['user']>>('/auth/me');
  },
};
