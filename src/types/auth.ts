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
  role?: AccountRole;
}

export interface AuthResponseData {
  access_token: string;
  refresh_token?: string;
  user: AdminUser;
}
