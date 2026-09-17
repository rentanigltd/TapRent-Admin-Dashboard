export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export type AccountRole = 'tenant' | 'landlord' | 'agent' | 'service_provider' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'banned' | 'pending';
export type KycVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface UserKycDetails {
  id?: string;
  user_id?: string;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  id_image_url?: string;
  avatar_url?: string;
  verification_status: KycVerificationStatus;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: AccountRole;
  status: AccountStatus;
  referral_code?: string;
  is_phone_verified: boolean;
  is_email_verified?: boolean;
  kyc?: UserKycDetails;
  created_at: string;
  updated_at: string;
}

export interface AdminUsersFilterParams {
  role?: AccountRole;
  status?: AccountStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UpdateRolePayload {
  role: AccountRole;
}

export interface UpdateStatusPayload {
  status: AccountStatus;
  reason?: string;
}

export interface VerifyUserPayload {
  status: 'approved' | 'rejected';
  rejection_reason?: string;
}

export interface AuditLogItem {
  id: string;
  admin_id: string;
  admin_name: string;
  target_entity: string;
  target_id: string;
  action: string;
  details?: string;
  ip_address?: string;
  timestamp: string;
}

export interface AuditLogFilterParams {
  admin_id?: string;
  target_entity?: string;
  target_id?: string;
  action?: string;
  page?: number;
  limit?: number;
}

export interface AdminStats {
  total_users: number;
  active_landlords: number;
  active_tenants: number;
  active_agents: number;
  service_providers: number;
  total_properties: number;
  pending_kyc_count: number;
  escrow_volume_naira: number;
}

export interface CreateSingleSlotPayload {
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
}

export interface CreateBatchSlotsPayload {
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  slot_duration_minutes: number;
  break_duration_minutes: number;
}
