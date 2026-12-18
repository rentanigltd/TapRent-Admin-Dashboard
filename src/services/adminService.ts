import { adminFetch } from "@/lib/api-client";
import {
  AddReportNotePayload,
  AdminDocumentPricingData,
  AdminLedgerFilterParams,
  AdminLedgerResponseData,
  AdminPropertiesFilterParams,
  AdminPropertiesResponseData,
  AdminPropertyItem,
  AdminStats,
  AdminUser,
  AdminUsersFilterParams,
  AdminUsersResponseData,
  ApiResponse,
  AppVersionConfig,
  AssignReferralCodePayload,
  AssignReportPayload,
  AssignSupportTicketPayload,
  AuditLogFilterParams,
  AuditLogItem,
  BillingPlan,
  CreateBatchSlotsPayload,
  CreateBillingPlanPayload,
  CreateSingleSlotPayload,
  DeleteAdminPropertyPayload,
  FlagAdminPropertyPayload,
  FlaggedReview,
  FlaggedReviewsResponseData,
  InspectionFeeSettings,
  InspectionRefundsFilterParams,
  InspectionRefundsResponseData,
  KycApplicationsFilterParams,
  KycApplicationsResponseData,
  LedgerTransaction,
  ModerationReportDetailResponseData,
  ModerationReportFilterParams,
  ModerationReportsResponseData,
  OnboardedStaffData,
  OnboardStaffPayload,
  PendingServiceProviderProfile,
  PendingServiceProvidersResponseData,
  PlatformService,
  PushBatchNotificationPayload,
  PushBatchNotificationResult,
  ReplySupportTicketPayload,
  ReportInvestigationNote,
  ResolveReportPayload,
  ReviewInspectionRefundPayload,
  ReviewServiceProviderPayload,
  SetStatePricePayload,
  StatePriceOverride,
  SupportAvailabilityStatus,
  SupportTicket,
  SupportTicketDetailData,
  SupportTicketMessage,
  SupportTicketsFilterParams,
  SupportTicketsResponseData,
  ToggleServiceMonetizationPayload,
  UpdateAppVersionPayload,
  UpdateFreemiumRulesPayload,
  UpdateInspectionFeePayload,
  UpdateLegalConvenienceFeePayload,
  UpdateRolePayload,
  UpdateStatusPayload,
  UpdateSupportTicketStatusPayload,
  UpdateWithdrawalFeePayload,
  UpsertDocumentPricingPayload,
  VerifyUserPayload,
  WithdrawalFeeSettings,
} from "@/types/admin";

interface RawUserDetailResponse {
  user?: AdminUser;
  kyc?: AdminUser["kyc"];
  tenant_profile?: AdminUser["tenant_profile"];
  landlord_profile?: AdminUser["landlord_profile"];
  agent_profile?: AdminUser["agent_profile"];
  service_provider_profile?: AdminUser["service_provider_profile"];
  recent_audit_logs?: AuditLogItem[];
  has_security_question?: boolean;
  security_question?: string;
  security_answer?: string;
  id?: string;
}

interface RawAuditLogsResponse {
  logs?: AuditLogItem[];
  total?: number;
  page?: number;
  limit?: number;
}

interface RawUsersResponse {
  users?: AdminUser[];
  total?: number;
  total_items?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
}

export const adminService = {
  // ==========================================
  // 1. USER & IDENTITY MANAGEMENT
  // ==========================================

  /**
   * GET /admin/users - Get All Users with optional filters
   */
  async getUsers(
    params: AdminUsersFilterParams = {}
  ): Promise<ApiResponse<AdminUsersResponseData>> {
    const query = new URLSearchParams();
    if (params.role) query.append("role", params.role);
    if (params.status) query.append("status", params.status);
    if (params.verification_status) query.append("verification_status", params.verification_status);
    if (params.search) query.append("search", params.search);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    const res = await adminFetch<ApiResponse<RawUsersResponse | AdminUser[]>>(
      `/admin/users${queryStr ? `?${queryStr}` : ""}`
    );

    const rawData = res.data;
    if (Array.isArray(rawData)) {
      return {
        ...res,
        data: {
          users: rawData,
          total: rawData.length,
          page: params.page || 1,
          limit: params.limit || rawData.length,
          total_pages: 1,
        },
      };
    }

    return {
      ...res,
      data: {
        users: Array.isArray(rawData?.users) ? rawData.users : [],
        total: rawData?.total ?? rawData?.total_items ?? 0,
        page: rawData?.page ?? 1,
        limit: rawData?.limit ?? 20,
        total_pages: rawData?.total_pages ?? 1,
      },
    };
  },

  /**
   * GET /admin/users/:user_id - Get User by ID
   */
  async getUserById(
    userId: string
  ): Promise<ApiResponse<AdminUser>> {
    const res = await adminFetch<ApiResponse<RawUserDetailResponse | AdminUser>>(
      `/admin/users/${userId}`
    );
    const rawData = res.data as RawUserDetailResponse;
    const resolvedUser: AdminUser =
      rawData && rawData.user && !rawData.id
        ? {
            ...rawData.user,
            kyc: rawData.kyc ?? rawData.user.kyc,
            tenant_profile: rawData.tenant_profile ?? rawData.user.tenant_profile,
            landlord_profile: rawData.landlord_profile ?? rawData.user.landlord_profile,
            agent_profile: rawData.agent_profile ?? rawData.user.agent_profile,
            service_provider_profile:
              rawData.service_provider_profile ?? rawData.user.service_provider_profile,
            recent_audit_logs: rawData.recent_audit_logs ?? rawData.user.recent_audit_logs,
            has_security_question:
              rawData.has_security_question ?? rawData.user.has_security_question,
            security_question:
              rawData.security_question ?? rawData.user.security_question,
            security_answer:
              rawData.security_answer ?? rawData.user.security_answer,
          }
        : (res.data as AdminUser);

    return {
      ...res,
      data: resolvedUser,
    };
  },

  /**
   * PATCH /admin/users/:id/role - Update User Role
   */
  async updateUserRole(
    userId: string,
    rolePayload: UpdateRolePayload
  ): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify(rolePayload),
    });
  },

  /**
   * PATCH /admin/users/:id/status - Update User Account Status
   */
  async updateUserStatus(
    userId: string,
    statusPayload: UpdateStatusPayload
  ): Promise<ApiResponse<AdminUser>> {
    return adminFetch<ApiResponse<AdminUser>>(
      `/admin/users/${userId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(statusPayload),
      }
    );
  },

  /**
   * POST /admin/users/:id/verify - Verify User Registration / KYC Application
   * Strictly enforces action: "approve" | "reject"
   */
  async verifyUser(
    userId: string,
    verifyPayload: VerifyUserPayload
  ): Promise<ApiResponse<AdminUser>> {
    const payloadBody: Record<string, string> = {
      action: verifyPayload.action,
    };
    if (verifyPayload.rejection_reason) {
      payloadBody.rejection_reason = verifyPayload.rejection_reason;
    }
    if (verifyPayload.expires_at) {
      payloadBody.expires_at = verifyPayload.expires_at;
    }

    return adminFetch<ApiResponse<AdminUser>>(`/admin/users/${userId}/verify`, {
      method: "POST",
      body: JSON.stringify(payloadBody),
    });
  },

  /**
   * GET /admin/kyc-applications - List KYC Applications with summary and pagination
   */
  async getKycApplications(
    params: KycApplicationsFilterParams = {}
  ): Promise<ApiResponse<KycApplicationsResponseData>> {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.role) query.append("role", params.role);
    if (params.search) query.append("search", params.search);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    const qs = query.toString();
    return adminFetch<ApiResponse<KycApplicationsResponseData>>(
      `/admin/kyc-applications${qs ? `?${qs}` : ""}`
    );
  },

  /**
   * POST /admin/staff - Onboard / Provision Internal Staff Account (Admin Only)
   */
  async onboardStaff(
    payload: OnboardStaffPayload
  ): Promise<ApiResponse<OnboardedStaffData>> {
    return adminFetch<ApiResponse<OnboardedStaffData>>("/admin/staff", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * PATCH /admin/users/:id/referral-code - Assign Customer Custom Referral Code
   */
  async assignReferralCode(
    userId: string,
    payload: AssignReferralCodePayload
  ): Promise<ApiResponse<{ referral_code: string }>> {
    return adminFetch<ApiResponse<{ referral_code: string }>>(
      `/admin/users/${userId}/referral-code`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 2. FINANCIAL & LEDGER AUDIT
  // ==========================================

  /**
   * GET /admin/ledger - Get System-wide Ledger Transactions
   */
  async getLedger(
    params: AdminLedgerFilterParams = {}
  ): Promise<ApiResponse<AdminLedgerResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<AdminLedgerResponseData>>(
      `/admin/ledger${queryStr ? `?${queryStr}` : ""}`
    );
  },

  /**
   * GET /admin/ledger/:id - Get Ledger Transaction History by ID
   */
  async getLedgerById(id: string): Promise<ApiResponse<LedgerTransaction>> {
    return adminFetch<ApiResponse<LedgerTransaction>>(`/admin/ledger/${id}`);
  },

  // ==========================================
  // 3. SYSTEM STATS & AUDIT LOGS
  // ==========================================

  /**
   * GET /admin/stats - Admin Dashboard Statistics
   */
  async getStats(): Promise<ApiResponse<AdminStats>> {
    return adminFetch<ApiResponse<AdminStats>>("/admin/stats");
  },

  /**
   * GET /admin/audit-logs - System Audit Logs
   */
  async getAuditLogs(
    params: AuditLogFilterParams = {}
  ): Promise<ApiResponse<AuditLogItem[]>> {
    const query = new URLSearchParams();
    if (params.admin_id) query.append("admin_id", params.admin_id);
    if (params.target_entity)
      query.append("target_entity", params.target_entity);
    if (params.target_id) query.append("target_id", params.target_id);
    if (params.action) query.append("action", params.action);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    const res = await adminFetch<ApiResponse<RawAuditLogsResponse | AuditLogItem[]>>(
      `/admin/audit-logs${queryStr ? `?${queryStr}` : ""}`
    );

    const rawData = res.data;
    if (Array.isArray(rawData)) {
      return { ...res, data: rawData };
    }
    return { ...res, data: rawData?.logs ?? [] };
  },

  // ==========================================
  // 4. SERVICE PROVIDER APPROVALS (JOB PLUG)
  // ==========================================

  /**
   * GET /admin/service-providers/pending - List Pending Service Provider Profiles
   */
  async getPendingServiceProviders(
    params: { page?: number; limit?: number } = {}
  ): Promise<ApiResponse<PendingServiceProvidersResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<PendingServiceProvidersResponseData>>(
      `/admin/service-providers/pending${queryStr ? `?${queryStr}` : ""}`
    );
  },

  /**
   * POST /admin/service-providers/:id/review - Review Service Provider Profile (Approve / Reject)
   */
  async reviewServiceProvider(
    id: string,
    payload: ReviewServiceProviderPayload
  ): Promise<ApiResponse<PendingServiceProviderProfile>> {
    return adminFetch<ApiResponse<PendingServiceProviderProfile>>(
      `/admin/service-providers/${id}/review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 5. REPORTING & MODERATION QUEUE
  // ==========================================

  /**
   * GET /admin/reports - Moderation Queue (List Reports)
   */
  async getReports(
    params: ModerationReportFilterParams = {}
  ): Promise<ApiResponse<ModerationReportsResponseData>> {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.priority) query.append("priority", params.priority);
    if (params.category) query.append("category", params.category);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<ModerationReportsResponseData>>(
      `/admin/reports${queryStr ? `?${queryStr}` : ""}`
    );
  },

  /**
   * GET /admin/reports/:id - Get Report 360 Detail
   */
  async getReportById(
    reportId: string
  ): Promise<ApiResponse<ModerationReportDetailResponseData>> {
    return adminFetch<ApiResponse<ModerationReportDetailResponseData>>(
      `/admin/reports/${reportId}`
    );
  },

  /**
   * POST /admin/reports/:id/notes - Add Investigation Note
   */
  async addReportNote(
    reportId: string,
    payload: AddReportNotePayload
  ): Promise<ApiResponse<ReportInvestigationNote>> {
    return adminFetch<ApiResponse<ReportInvestigationNote>>(
      `/admin/reports/${reportId}/notes`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * POST /admin/reports/:id/resolve - Resolve Report
   */
  async resolveReport(
    reportId: string,
    payload: ResolveReportPayload
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(
      `/admin/reports/${reportId}/resolve`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * POST /admin/reports/:id/assign - Assign Report to Admin
   */
  async assignReport(
    reportId: string,
    payload: AssignReportPayload
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(`/admin/reports/${reportId}/assign`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 6. REVIEW MODERATION
  // ==========================================

  /**
   * GET /admin/reviews/flagged - Get Flagged Reviews
   */
  async getFlaggedReviews(
    params: { page?: number; limit?: number } = {}
  ): Promise<ApiResponse<FlaggedReviewsResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));

    const queryStr = query.toString();
    return adminFetch<ApiResponse<FlaggedReviewsResponseData>>(
      `/admin/reviews/flagged${queryStr ? `?${queryStr}` : ""}`
    );
  },

  /**
   * POST /admin/reviews/:id/unflag - Clear Flag on a Review
   */
  async unflagReview(reviewId: string): Promise<ApiResponse<FlaggedReview>> {
    return adminFetch<ApiResponse<FlaggedReview>>(`/admin/reviews/${reviewId}/unflag`, {
      method: "POST",
    });
  },

  /**
   * DELETE /admin/reviews/:id - Delete a Flagged Review
   */
  async deleteReview(reviewId: string): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(`/admin/reviews/${reviewId}`, {
      method: "DELETE",
    });
  },

  // ==========================================
  // 7. WITHDRAWAL FEE SETUP
  // ==========================================

  /**
   * GET /admin/billing/fee-settings - Get Current Withdrawal Fee
   */
  async getWithdrawalFeeSettings(): Promise<ApiResponse<WithdrawalFeeSettings>> {
    return adminFetch<ApiResponse<WithdrawalFeeSettings>>(
      "/admin/billing/fee-settings"
    );
  },

  /**
   * PUT /admin/billing/fee-settings - Update Withdrawal Fee
   */
  async updateWithdrawalFeeSettings(
    payload: UpdateWithdrawalFeePayload
  ): Promise<ApiResponse<WithdrawalFeeSettings>> {
    return adminFetch<ApiResponse<WithdrawalFeeSettings>>(
      "/admin/billing/fee-settings",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * GET /admin/billing/inspection-fee-settings - Get Current Inspection Fee Settings
   */
  async getInspectionFeeSettings(): Promise<ApiResponse<InspectionFeeSettings>> {
    return adminFetch<ApiResponse<InspectionFeeSettings>>(
      "/admin/billing/inspection-fee-settings"
    );
  },

  /**
   * PUT /admin/billing/inspection-fee-settings - Update Inspection Fee Settings
   */
  async updateInspectionFeeSettings(
    payload: UpdateInspectionFeePayload
  ): Promise<ApiResponse<InspectionFeeSettings>> {
    return adminFetch<ApiResponse<InspectionFeeSettings>>(
      "/admin/billing/inspection-fee-settings",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * GET /admin/billing/legal-doc-pricing - List per-state legal document fees & convenience fee
   */
  async getAdminDocumentPricing(): Promise<ApiResponse<AdminDocumentPricingData>> {
    return adminFetch<ApiResponse<AdminDocumentPricingData>>("/admin/billing/legal-doc-pricing");
  },

  /**
   * PUT /admin/billing/legal-doc-pricing - Set/update per-state legal_fee by document_type
   */
  async upsertAdminDocumentPricing(
    payload: UpsertDocumentPricingPayload
  ): Promise<ApiResponse<Record<string, unknown>>> {
    return adminFetch<ApiResponse<Record<string, unknown>>>("/admin/billing/legal-doc-pricing", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * PUT /admin/billing/legal-doc-pricing - Update legal document platform_convenience_fee
   */
  async updateLegalConvenienceFee(
    payload: UpdateLegalConvenienceFeePayload
  ): Promise<ApiResponse<Record<string, unknown>>> {
    return adminFetch<ApiResponse<Record<string, unknown>>>(
      "/admin/billing/legal-doc-pricing",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 8. DYNAMIC BILLING & STATE PRICING PLANS
  // ==========================================

  /**
   * GET /admin/billing/services - List Platform Services
   */
  async getBillingServices(): Promise<ApiResponse<PlatformService[]>> {
    return adminFetch<ApiResponse<PlatformService[]>>(
      "/admin/billing/services"
    );
  },

  /**
   * PATCH /admin/billing/services/:service/monetization - Toggle Service Monetization
   */
  async toggleServiceMonetization(
    serviceCode: string,
    payload: ToggleServiceMonetizationPayload
  ): Promise<ApiResponse<{ is_monetized: boolean; service_code: string }>> {
    return adminFetch<ApiResponse<{ is_monetized: boolean; service_code: string }>>(
      `/admin/billing/services/${serviceCode}/monetization`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * PATCH /admin/billing/services/:service_code/freemium-rules - Update Service Freemium Rules
   */
  async updateServiceFreemiumRules(
    serviceCode: string,
    payload: UpdateFreemiumRulesPayload
  ): Promise<ApiResponse<PlatformService>> {
    return adminFetch<ApiResponse<PlatformService>>(
      `/admin/billing/services/${serviceCode}/freemium-rules`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * GET /admin/billing/plans - List All Billing Plans
   */
  async getBillingPlans(): Promise<ApiResponse<BillingPlan[]>> {
    return adminFetch<ApiResponse<BillingPlan[]>>("/admin/billing/plans");
  },

  /**
   * POST /admin/billing/plans - Create a Billing Plan
   */
  async createBillingPlan(
    payload: CreateBillingPlanPayload
  ): Promise<ApiResponse<BillingPlan>> {
    return adminFetch<ApiResponse<BillingPlan>>("/admin/billing/plans", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /**
   * GET /admin/billing/plans/:plan_id/prices - List State Billing Plans with Prices
   */
  async getStatePrices(
    planId: string
  ): Promise<ApiResponse<StatePriceOverride[]>> {
    return adminFetch<ApiResponse<StatePriceOverride[]>>(
      `/admin/billing/plans/${planId}/prices`
    );
  },

  /**
   * PUT /admin/billing/plans/:plan_id/prices/:state - Set State Price Override
   */
  async setStatePrice(
    planId: string,
    state: string,
    payload: SetStatePricePayload
  ): Promise<ApiResponse<StatePriceOverride>> {
    return adminFetch<ApiResponse<StatePriceOverride>>(
      `/admin/billing/plans/${planId}/prices/${state}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * DELETE /admin/billing/plans/:plan_id/prices/:state - Delete State Price Override
   */
  async deleteStatePrice(
    planId: string,
    state: string
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(
      `/admin/billing/plans/${planId}/prices/${state}`,
      {
        method: "DELETE",
      }
    );
  },

  // ==========================================
  // 9. INSPECTION SLOTS (PROPERTIES)
  // ==========================================

  /**
   * POST /properties/:property_id/inspection-slots - Create Single Slot
   */
  async createSingleSlot(
    propertyId: string,
    payload: CreateSingleSlotPayload
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(
      `/properties/${propertyId}/inspection-slots`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * POST /properties/:property_id/inspection-slots/batch - Create Booking Slot Batch
   */
  async createBatchSlots(
    propertyId: string,
    payload: CreateBatchSlotsPayload
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(
      `/properties/${propertyId}/inspection-slots/batch`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 10. ADMIN BATCH PUSH NOTIFICATIONS
  // ==========================================

  /**
   * POST /admin/notifications/push-batch - Broadcast Push & In-App Notification
   */
  async sendPushBatch(
    payload: PushBatchNotificationPayload
  ): Promise<ApiResponse<PushBatchNotificationResult>> {
    return adminFetch<ApiResponse<PushBatchNotificationResult>>(
      "/admin/notifications/push-batch",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 11. APP VERSION MANAGEMENT
  // ==========================================

  /**
   * GET /app-version - Fetch current platform-wide mobile app version config
   */
  async getAppVersion(): Promise<ApiResponse<AppVersionConfig>> {
    return adminFetch<ApiResponse<AppVersionConfig>>("/app-version");
  },

  /**
   * PATCH /admin/app-version - Partially update mobile app version config (Super Admin only)
   */
  async updateAppVersion(
    payload: UpdateAppVersionPayload
  ): Promise<ApiResponse<AppVersionConfig>> {
    return adminFetch<ApiResponse<AppVersionConfig>>("/admin/app-version", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 12. INSPECTION REFUNDS
  // ==========================================

  /**
   * GET /admin/inspections/refunds - List Inspection Refund Requests
   */
  async getInspectionRefunds(
    params: InspectionRefundsFilterParams = {}
  ): Promise<ApiResponse<InspectionRefundsResponseData>> {
    const query = new URLSearchParams();
    if (params.status) query.append("status", params.status);
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    const qs = query.toString();
    return adminFetch<ApiResponse<InspectionRefundsResponseData>>(
      `/admin/inspections/refunds${qs ? `?${qs}` : ""}`
    );
  },

  /**
   * POST /admin/inspections/:inspection_id/refund-review - Approve or Reject Refund Request
   */
  async reviewInspectionRefund(
    inspectionId: string,
    payload: ReviewInspectionRefundPayload
  ): Promise<ApiResponse<Record<string, unknown>>> {
    return adminFetch<ApiResponse<Record<string, unknown>>>(
      `/admin/inspections/${inspectionId}/refund-review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 13. CUSTOMER SUPPORT DESK
  // ==========================================

  /**
   * GET /admin/support/tickets - List Support Tickets
   */
  async getSupportTickets(
    params: SupportTicketsFilterParams = {}
  ): Promise<ApiResponse<SupportTicketsResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    if (params.status) query.append("status", params.status);
    if (params.pool) query.append("pool", params.pool);
    if (params.priority) query.append("priority", params.priority);
    if (params.category) query.append("category", params.category);
    if (params.search) query.append("search", params.search);
    const qs = query.toString();
    return adminFetch<ApiResponse<SupportTicketsResponseData>>(
      `/admin/support/tickets${qs ? `?${qs}` : ""}`
    );
  },

  /**
   * GET /admin/support/tickets/:id - Get Support Ticket Thread
   */
  async getSupportTicketById(
    ticketId: string
  ): Promise<ApiResponse<SupportTicketDetailData>> {
    return adminFetch<ApiResponse<SupportTicketDetailData>>(
      `/admin/support/tickets/${ticketId}`
    );
  },

  /**
   * POST /admin/support/tickets/:id/claim - Atomic Claim from Shared Pool
   */
  async claimSupportTicket(
    ticketId: string
  ): Promise<ApiResponse<SupportTicket>> {
    return adminFetch<ApiResponse<SupportTicket>>(
      `/admin/support/tickets/${ticketId}/claim`,
      {
        method: "POST",
      }
    );
  },

  /**
   * POST /admin/support/tickets/:id/assign - Super Admin Assign Ticket to Agent
   */
  async assignSupportTicket(
    ticketId: string,
    payload: AssignSupportTicketPayload
  ): Promise<ApiResponse<SupportTicket>> {
    return adminFetch<ApiResponse<SupportTicket>>(
      `/admin/support/tickets/${ticketId}/assign`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * PATCH /admin/support/availability - Set Staff Support Availability
   */
  async updateSupportAvailability(
    availability_status: SupportAvailabilityStatus
  ): Promise<ApiResponse<{ availability_status: SupportAvailabilityStatus }>> {
    return adminFetch<ApiResponse<{ availability_status: SupportAvailabilityStatus }>>(
      "/admin/support/availability",
      {
        method: "PATCH",
        body: JSON.stringify({ availability_status }),
      }
    );
  },

  /**
   * POST /admin/support/tickets/:id/reply - Send Public Reply or Internal Note
   */
  async replySupportTicket(
    ticketId: string,
    payload: ReplySupportTicketPayload
  ): Promise<ApiResponse<SupportTicketMessage>> {
    return adminFetch<ApiResponse<SupportTicketMessage>>(
      `/admin/support/tickets/${ticketId}/reply`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * PATCH /admin/support/tickets/:id/status - Update Support Ticket Status
   */
  async updateSupportTicketStatus(
    ticketId: string,
    payload: UpdateSupportTicketStatusPayload
  ): Promise<ApiResponse<SupportTicket>> {
    return adminFetch<ApiResponse<SupportTicket>>(
      `/admin/support/tickets/${ticketId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // 14. PROPERTY MODERATION
  // ==========================================

  /**
   * GET /admin/properties - List All Properties with moderation filters
   */
  async getAdminProperties(
    params: AdminPropertiesFilterParams = {}
  ): Promise<ApiResponse<AdminPropertiesResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    if (params.status) query.append("status", params.status);
    if (params.search) query.append("search", params.search);
    if (params.owner_id) query.append("owner_id", params.owner_id);
    if (params.listing_type) query.append("listing_type", params.listing_type);
    if (params.include_deleted !== undefined) {
      query.append("include_deleted", String(params.include_deleted));
    }
    const qs = query.toString();
    return adminFetch<ApiResponse<AdminPropertiesResponseData>>(
      `/admin/properties${qs ? `?${qs}` : ""}`
    );
  },

  /**
   * PATCH /admin/properties/:id/flag - Flag or Unflag a Property Listing
   */
  async flagAdminProperty(
    propertyId: string,
    payload: FlagAdminPropertyPayload
  ): Promise<ApiResponse<AdminPropertyItem>> {
    return adminFetch<ApiResponse<AdminPropertyItem>>(
      `/admin/properties/${propertyId}/flag`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * DELETE /admin/properties/:id - Soft-Delete a Property Listing with reason
   */
  async deleteAdminProperty(
    propertyId: string,
    payload: DeleteAdminPropertyPayload
  ): Promise<ApiResponse<AdminPropertyItem>> {
    return adminFetch<ApiResponse<AdminPropertyItem>>(
      `/admin/properties/${propertyId}`,
      {
        method: "DELETE",
        body: JSON.stringify(payload),
      }
    );
  },
};
