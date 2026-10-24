import { AccountRole, AdminUser } from './admin';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  full_name: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password?: string;
  role?: AccountRole;
}

export interface SendOtpPayload {
  email?: string;
  phone_number?: string;
}

export interface VerifyOtpPayload {
  email?: string;
  phone_number?: string;
  otp_code: string;
}

export interface AuthResponseData {
  access_token: string;
  expires_at: number;
  refresh_token?: string;
  user: AdminUser;
}
