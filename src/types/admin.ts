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

export type AccountRole =
  | "tenant"
  | "landlord"
  | "agent"
  | "service_provider"
  | "admin"
  | "accountant"
  | "legal_practitioner"
  | "customer_support";
export type StaffProvisionRole = "admin" | "accountant" | "legal_practitioner" | "customer_support";

export interface OnboardStaffPayload {
  full_name: string;
  email: string;
  phone_number: string;
  role: StaffProvisionRole;
  password: string;
  reason?: string;
}

export interface OnboardedStaffData {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: StaffProvisionRole;
  status: AccountStatus;
  is_email_verified: boolean;
  is_phone_verified: boolean;
  created_by?: string;
  created_at?: string;
}
export type AccountStatus = "active" | "suspended" | "banned" | "pending" | "deactivated" | "flagged";
export type KycVerificationStatus = "unverified" | "pending" | "verified" | "rejected";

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
  verified_at?: string | null;
  verified_by?: string | null;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TenantProfile {
  id: string;
  user_id: string;
  employment_status?: string;
  monthly_income_range?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LandlordProfile {
  id: string;
  user_id: string;
  company_name?: string;
  is_corporate?: boolean;
  tax_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AgentProfile {
  id: string;
  user_id: string;
  agency_name?: string;
  cac_number?: string;
  license_number?: string;
  experience_years?: number;
  office_address?: {
    city?: string;
    state?: string;
    street?: string;
  } | null;
  rating?: number;
  specialties?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface ServiceProviderProfile {
  id: string;
  user_id: string;
  approval_status?: string;
  business_name?: string;
  category?: string;
  certifications?: string[];
  completed_jobs_count?: number;
  has_claimed_trial?: boolean;
  is_subscribed?: boolean;
  rating?: number;
  service_radius_km?: number;
  sub_categories?: string[];
  trial_days_remaining?: number;
  years_of_experience?: number;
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
  referred_by?: string | null;
  is_phone_verified: boolean;
  is_email_verified?: boolean;
  must_change_password?: boolean;
  kyc?: UserKycDetails | null;
  tenant_profile?: TenantProfile | null;
  landlord_profile?: LandlordProfile | null;
  agent_profile?: AgentProfile | null;
  service_provider_profile?: ServiceProviderProfile | null;
  recent_audit_logs?: AuditLogItem[];
  has_security_question?: boolean;
  security_question?: string;
  security_answer?: string;
  created_at: string;
  updated_at: string;
}

export interface AdminUsersFilterParams {
  role?: AccountRole;
  status?: AccountStatus;
  verification_status?: KycVerificationStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdminUsersResponseData {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface UpdateRolePayload {
  role: AccountRole;
  reason?: string;
}

export interface UpdateStatusPayload {
  status: AccountStatus;
  reason?: string;
}

export interface VerifyUserPayload {
  action: "approve" | "reject";
  rejection_reason?: string;
  expires_at?: string;
}

export interface KycApplicationItem {
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: AccountRole;
  account_status: AccountStatus;
  avatar_url?: string;
  country?: string;
  state?: string;
  lga?: string;
  id_type?: string;
  id_number?: string;
  id_image_url?: string;
  verification_status: KycVerificationStatus;
  has_submission?: boolean;
  rejection_reason?: string;
  verified_at?: string | null;
  verified_by?: string | null;
  updated_at?: string;
}

export interface KycApplicationsFilterParams {
  status?: KycVerificationStatus | "";
  role?: AccountRole | "";
  search?: string;
  page?: number;
  limit?: number;
}

export interface KycApplicationsResponseData {
  applications: KycApplicationItem[];
  summary?: {
    pending: number;
    verified: number;
    rejected: number;
    unverified: number;
  };
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface AssignReferralCodePayload {
  referral_code: string;
  reason?: string;
}

export interface AuditLogItem {
  id: string;
  admin_id: string;
  admin_name: string;
  target_entity: string;
  target_id: string;
  action: string;
  details?: string | Record<string, unknown> | null;
  ip_address?: string;
  timestamp?: string;
  created_at?: string;
}

export interface AuditLogFilterParams {
  admin_id?: string;
  target_entity?: string;
  target_id?: string;
  action?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogsResponseData {
  logs: AuditLogItem[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface AdminStats {
  total_users: number;
  total_landlords?: number;
  total_tenants?: number;
  total_properties: number;
  total_revenue?: number;
  active_landlords?: number;
  active_tenants?: number;
  active_agents?: number;
  service_providers?: number;
  pending_kyc_count?: number;
  escrow_volume_naira?: number;
  users?: {
    total: number;
    tenants: number;
    landlords: number;
    agents: number;
    service_providers: number;
    admins?: number;
    new_last_30_days?: number;
    new_last_7_days?: number;
  };
  verifications?: {
    pending: number;
    verified: number;
    rejected: number;
  };
}

// ----------------- Ledger Types -----------------
export type LedgerEntryType = "credit" | "debit";

export interface LedgerTransaction {
  id: string;
  transaction_reference: string;
  user_id: string;
  entry_type: LedgerEntryType | string;
  transaction_category: string;
  amount: number;
  fee_amount: number;
  net_amount: number;
  currency: string;
  payment_method?: string;
  bank_account_id?: string;
  paystack_recipient_code?: string;
  source_entity_type?: string;
  source_entity_id?: string;
  status: "pending" | "success" | "failed" | string;
  narration?: string;
  created_at: string;
}

export interface AdminLedgerFilterParams {
  page?: number;
  limit?: number;
}

export interface AdminLedgerResponseData {
  transactions: LedgerTransaction[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// ----------------- Service Provider Review (Job Plug) -----------------
export interface PendingServiceProviderProfile {
  id: string;
  user_id: string;
  business_name: string;
  category: string;
  sub_categories?: string[];
  bio?: string;
  years_of_experience?: number;
  hourly_rate?: number;
  certifications?: string[];
  service_radius_km?: number;
  approval_status: "pending_approval" | "pending" | "approved" | "rejected" | string;
  has_claimed_trial?: boolean;
  trial_days_remaining?: number;
  is_subscribed?: boolean;
  rating?: number;
  completed_jobs_count?: number;
  created_at: string;
  updated_at: string;
  user?: Partial<AdminUser>;
}

export interface PendingServiceProvidersResponseData {
  profiles: PendingServiceProviderProfile[];
  limit: number;
  page: number;
  total_count?: number;
}

export interface ReviewServiceProviderPayload {
  action: "approve" | "reject";
  reason?: string;
  rejection_reason?: string;
}

// ----------------- Moderation Queue & Reports -----------------
export type ReportStatus = "pending" | "in_review" | "resolved" | "dismissed";
export type ReportPriority = "low" | "medium" | "high" | "critical";

export interface ModerationReportFilterParams {
  status?: string;
  priority?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface ReportInvestigationNote {
  id: string;
  report_id: string;
  admin_id: string;
  admin_name?: string;
  note: string;
  created_at: string;
}

export interface ModerationReport {
  id: string;
  reporter_id: string;
  reporter_snapshot?: {
    id: string;
    role?: string;
    email?: string;
    full_name?: string;
    phone_number?: string;
    verification_status?: string;
  };
  target_type: "property" | "user" | "review" | string;
  target_id: string;
  target_snapshot?: Record<string, unknown>;
  has_verified_interaction?: boolean;
  reason_category: string;
  title?: string;
  description: string;
  attachments?: string[];
  status: ReportStatus | string;
  priority: ReportPriority | string;
  assigned_to?: string;
  resolution_notes?: string;
  action_taken?: string;
  created_at: string;
  updated_at: string;
}

export interface ModerationReportsResponseData {
  reports: ModerationReport[];
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface ModerationReportDetailResponseData {
  report: ModerationReport;
  notes?: ReportInvestigationNote[];
}

export interface AddReportNotePayload {
  note: string;
}

export interface ResolveReportPayload {
  status: "resolved" | "dismissed" | string;
  action_taken: string;
  resolution_notes?: string;
}

export interface AssignReportPayload {
  admin_id: string;
}

// ----------------- Review Moderation -----------------
export interface FlaggedReview {
  id: string;
  reviewer_id: string;
  reviewer_name?: string;
  target_type: string;
  target_id: string;
  interaction_type?: string;
  interaction_id?: string;
  is_verified_interaction?: boolean;
  rating: number;
  headline?: string;
  review: string;
  response_text?: string;
  responded_at?: string;
  is_flagged: boolean;
  flag_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface FlaggedReviewsResponseData {
  reviews: FlaggedReview[];
  total_count?: number;
  page?: number;
  page_size?: number;
  total_pages?: number;
}

// ----------------- Withdrawal Fee Setup -----------------
export interface WithdrawalFeeSettings {
  feature_code: string;
  fee_percentage: number;
  cap_amount: number;
  min_withdrawal_amount: number;
  is_active: boolean;
  updated_at?: string;
  updated_by?: string;
}

export interface UpdateWithdrawalFeePayload {
  fee_percentage: number;
  cap_amount: number;
  min_withdrawal_amount: number;
  is_active?: boolean;
}

// ----------------- Inspection Fee Setup -----------------
export interface InspectionFeeSettings {
  code?: string;
  name?: string;
  is_monetized: boolean;
  platform_percentage: number;
  min_fee_ngn: number;
  max_cap_ngn?: number;
  updated_at?: string;
  updated_by?: string;
}

export interface UpdateInspectionFeePayload {
  is_monetized?: boolean;
  platform_percentage?: number;
  min_fee_ngn?: number;
  max_cap_ngn?: number;
}

// ----------------- Legal Document Pricing & Convenience Fee -----------------
export interface LegalDocumentPricingEntry {
  id?: string;
  document_type: string;
  state: string;
  legal_fee: number;
  currency?: string;
  updated_at?: string;
  updated_by?: string;
}

export interface AdminDocumentPricingData {
  platform_convenience_fee?: number;
  convenience_fee_is_active?: boolean;
  is_active?: boolean;
  currency?: string;
  default_legal_fee?: number;
  pricing?: LegalDocumentPricingEntry[];
  overrides?: LegalDocumentPricingEntry[];
  entries?: LegalDocumentPricingEntry[];
}

export interface UpsertDocumentPricingPayload {
  document_type: string;
  state: string;
  legal_fee: number;
}

export interface UpdateLegalConvenienceFeePayload {
  platform_convenience_fee: number;
  is_active?: boolean;
}

export interface UpdateFreemiumRulesPayload {
  freemium_rules: Record<string, unknown>;
}

// ----------------- Dynamic Billing & State Pricing Plans -----------------
export interface PlatformService {
  code: string;
  name: string;
  description?: string;
  is_monetized: boolean;
  freemium_rules?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface ToggleServiceMonetizationPayload {
  is_monetized: boolean;
}

export interface BillingPlan {
  id: string;
  service_code: string;
  code: string;
  name: string;
  billing_type: "duration_pass" | "recurring" | "pay_per_use" | string;
  duration_days: number;
  units_credited: number;
  features?: Record<string, unknown>;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateBillingPlanPayload {
  service_code: string;
  code: string;
  name: string;
  billing_type: "duration_pass" | "recurring" | "pay_per_use" | string;
  duration_days: number;
  units_credited?: number;
  features?: Record<string, unknown>;
  is_active: boolean;
}

export interface StatePriceOverride {
  id: string;
  plan_id: string;
  state: string;
  price: number;
  currency: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SetStatePricePayload {
  price: number;
  currency?: string;
  is_active?: boolean;
}

// ----------------- Inspection Slots (Properties) -----------------
export interface CreateSingleSlotPayload {
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
}

export interface CreateBatchSlotsPayload {
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  slot_duration_minutes: number;
  break_duration_minutes: number;
  exclude_weekends?: boolean;
}

// ----------------- Admin Batch Push Notifications -----------------
export interface PushBatchNotificationPayload {
  title: string;
  message: string;
  target_type: "all" | "roles" | "users";
  target_roles?: string[];
  target_user_ids?: string[];
  data?: Record<string, unknown>;
  sound?: string;
  priority?: "default" | "normal" | "high";
  save_in_app?: boolean;
}

export interface PushBatchNotificationResult {
  total_recipients?: number;
  total_devices_targeted?: number;
  successful_dispatches?: number;
  failed_dispatches?: number;
  in_app_records_created?: number;
  sent_count?: number;
  failed_count?: number;
  target_count?: number;
  [key: string]: unknown;
}

// ----------------- App Version Management -----------------
export interface AppVersionConfig {
  current_version: string;
  min_supported_version: string;
  force_update: boolean;
  release_notes?: string | null;
  ios_store_url?: string | null;
  android_store_url?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
}

export interface UpdateAppVersionPayload {
  current_version?: string;
  min_supported_version?: string;
  force_update?: boolean;
  release_notes?: string;
  ios_store_url?: string;
  android_store_url?: string;
}

// ----------------- Inspection Refunds -----------------
export type InspectionRefundStatus = "pending" | "approved" | "rejected";

export interface InspectionRefundItem {
  id: string;
  booking_id: string;
  escrow_id?: string;
  tenant_id: string;
  tenant_name?: string;
  tenant_email?: string;
  property_id: string;
  listing_id?: string;
  property_title?: string;
  amount: number;
  currency?: string;
  reason: string;
  status: InspectionRefundStatus | string;
  reviewed_by?: string | null;
  review_note?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface InspectionRefundsFilterParams {
  status?: InspectionRefundStatus | "";
  page?: number;
  limit?: number;
}

export interface InspectionRefundsResponseData {
  refunds: InspectionRefundItem[];
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface ReviewInspectionRefundPayload {
  action: "approve" | "reject";
  note?: string;
}

// ----------------- Customer Support Desk -----------------
export type SupportTicketStatus =
  | "open"
  | "in_progress"
  | "waiting_on_user"
  | "resolved"
  | "closed";

export type SupportTicketPriority = "low" | "normal" | "high" | "urgent";

export type SupportAvailabilityStatus = "available" | "busy" | "offline";

export interface SupportTicket {
  id: string;
  ticket_number?: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  subject: string;
  category: string;
  priority: SupportTicketPriority | string;
  status: SupportTicketStatus | string;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  assignee_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportTicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_name?: string;
  sender_role?: string;
  message: string;
  attachments?: string[];
  is_internal_note?: boolean;
  created_at: string;
}

export interface SupportTicketsFilterParams {
  page?: number;
  limit?: number;
  status?: SupportTicketStatus | "";
  pool?: "unassigned" | "mine" | "all" | "";
  priority?: SupportTicketPriority | "";
  category?: string;
  search?: string;
}

export interface SupportTicketsResponseData {
  tickets: SupportTicket[];
  total_records: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface SupportTicketDetailData {
  ticket: SupportTicket;
  messages: SupportTicketMessage[];
}

export interface ReplySupportTicketPayload {
  message: string;
  attachments?: string[];
  is_internal_note: boolean;
}

export interface AssignSupportTicketPayload {
  assignee_id: string;
}

export interface UpdateSupportTicketStatusPayload {
  status: SupportTicketStatus;
}

// ----------------- Admin Property Moderation -----------------
export interface AdminPropertyItem {
  id: string;
  listing_id: string;
  owner_id: string;
  owner_name?: string;
  owner_email?: string;
  listing_type: string;
  status: string;
  price: number;
  currency?: string;
  state?: string;
  city?: string;
  lga?: string;
  property_description?: string;
  main_image?: string;
  is_flagged: boolean;
  flag_reason?: string | null;
  flagged_by?: string | null;
  flagged_at?: string | null;
  is_deleted: boolean;
  deleted_at?: string | null;
  deletion_reason?: string | null;
  listing_date?: string;
  created_at: string;
  updated_at?: string;
}

export interface AdminPropertiesFilterParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  owner_id?: string;
  listing_type?: string;
  include_deleted?: boolean;
}

export interface AdminPropertiesResponseData {
  properties: AdminPropertyItem[];
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface FlagAdminPropertyPayload {
  is_flagged: boolean;
  reason: string;
}

export interface DeleteAdminPropertyPayload {
  reason: string;
}
