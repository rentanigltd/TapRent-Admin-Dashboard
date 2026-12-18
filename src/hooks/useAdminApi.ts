import { useAuth } from '@/providers/AuthProvider';
import { adminQueryOptions } from '@/lib/admin-query';
import type { PortalStaffRole } from '@/lib/auth-contract';
import { adminService } from "@/services/adminService";
import {
  AccountRole,
  AccountStatus,
  AddReportNotePayload,
  AdminLedgerFilterParams,
  AdminPropertiesFilterParams,
  AdminUsersFilterParams,
  AssignReferralCodePayload,
  AssignReportPayload,
  AssignSupportTicketPayload,
  AuditLogFilterParams,
  CreateBatchSlotsPayload,
  CreateBillingPlanPayload,
  CreateSingleSlotPayload,
  DeleteAdminPropertyPayload,
  FlagAdminPropertyPayload,
  InspectionRefundsFilterParams,
  KycApplicationsFilterParams,
  ModerationReportFilterParams,
  OnboardStaffPayload,
  PushBatchNotificationPayload,
  ReplySupportTicketPayload,
  ResolveReportPayload,
  ReviewInspectionRefundPayload,
  ReviewServiceProviderPayload,
  SetStatePricePayload,
  SupportAvailabilityStatus,
  SupportTicketsFilterParams,
  ToggleServiceMonetizationPayload,
  UpdateAppVersionPayload,
  UpdateFreemiumRulesPayload,
  UpdateInspectionFeePayload,
  UpdateLegalConvenienceFeePayload,
  UpdateSupportTicketStatusPayload,
  UpdateWithdrawalFeePayload,
  UpsertDocumentPricingPayload,
  VerifyUserPayload,
} from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ==========================================
// QUERY KEYS
// ==========================================
export const ADMIN_QUERY_KEYS = {
  users: (params?: AdminUsersFilterParams) => ["admin", "users", params],
  user: (userId: string) => ["admin", "user", userId],
  kycApplications: (params?: KycApplicationsFilterParams) => [
    "admin",
    "kyc-applications",
    params,
  ],
  auditLogs: (params?: AuditLogFilterParams) => ["admin", "audit-logs", params],
  stats: ["admin", "stats"],
  ledger: (params?: AdminLedgerFilterParams) => ["admin", "ledger", params],
  ledgerItem: (id: string) => ["admin", "ledger", "item", id],
  pendingServiceProviders: (params?: { page?: number; limit?: number }) => [
    "admin",
    "service-providers",
    "pending",
    params,
  ],
  reports: (params?: ModerationReportFilterParams) => [
    "admin",
    "reports",
    params,
  ],
  report: (id: string) => ["admin", "report", id],
  flaggedReviews: (params?: { page?: number; limit?: number }) => [
    "admin",
    "reviews",
    "flagged",
    params,
  ],
  withdrawalFee: ["admin", "billing", "fee-settings"],
  inspectionFee: ["admin", "billing", "inspection-fee-settings"],
  legalDocumentPricing: ["admin", "documents", "pricing"] as const,
  billingServices: ["admin", "billing", "services"],
  billingPlans: ["admin", "billing", "plans"],
  planPrices: (planId: string) => [
    "admin",
    "billing",
    "plans",
    planId,
    "prices",
  ],
  slots: (propertyId: string) => ["admin", "slots", propertyId],
  appVersion: ["admin", "app-version"] as const,
  inspectionRefunds: (params?: InspectionRefundsFilterParams) => [
    "admin",
    "inspection-refunds",
    params,
  ],
  supportTickets: (params?: SupportTicketsFilterParams) => [
    "admin",
    "support-tickets",
    params,
  ],
  supportTicket: (ticketId: string) => ["admin", "support-ticket", ticketId],
  adminProperties: (params?: AdminPropertiesFilterParams) => [
    "admin",
    "properties",
    params,
  ],
};

// ==========================================
// 1. USER & IDENTITY MANAGEMENT HOOKS
// ==========================================

/** Hook to fetch users with filters */
export function useAdminUsers(params: AdminUsersFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.users(params),
    queryFn: () => adminService.getUsers(params),
  });
}

/** Hook to fetch single user details */
export function useAdminUser(userId: string) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.user(userId),
    queryFn: () => adminService.getUserById(userId),
    enabled: Boolean(userId),
  });
}

/** Hook to update user role */
export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      role,
      reason,
    }: {
      userId: string;
      role: AccountRole;
      reason?: string;
    }) => adminService.updateUserRole(userId, { role, reason }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to update user account status (active/suspended/banned) */
export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
      reason,
    }: {
      userId: string;
      status: AccountStatus;
      reason?: string;
    }) => adminService.updateUserStatus(userId, { status, reason }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to list KYC applications via /admin/kyc-applications */
export function useKycApplications(params: KycApplicationsFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.kycApplications(params),
    queryFn: () => adminService.getKycApplications(params),
  });
}

/** Hook to approve/reject user KYC application */
export function useVerifyUserKyc() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: VerifyUserPayload;
    }) => adminService.verifyUser(userId, payload),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kyc-applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
    },
  });
}

/** Hook to assign customer custom referral code */
export function useAssignReferralCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: AssignReferralCodePayload;
    }) => adminService.assignReferralCode(userId, payload),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.user(userId) });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    },
  });
}

// ==========================================
// 2. FINANCIAL & LEDGER AUDIT HOOKS
// ==========================================

/** Hook to fetch system-wide ledger history */
export function useAdminLedger(params: AdminLedgerFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.ledger(params),
    queryFn: () => adminService.getLedger(params),
  });
}

/** Hook to fetch single ledger transaction by ID */
export function useAdminLedgerItem(id: string) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.ledgerItem(id),
    queryFn: () => adminService.getLedgerById(id),
    enabled: Boolean(id),
  });
}

// ==========================================
// 3. SYSTEM STATS & AUDIT LOGS HOOKS
// ==========================================

/** Hook to fetch overall admin dashboard statistics */
export function useAdminStats() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.stats,
    queryFn: () => adminService.getStats(),
  });
}

/** Hook to fetch audit logs */
export function useAuditLogs(params: AuditLogFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.auditLogs(params),
    queryFn: () => adminService.getAuditLogs(params),
  });
}

// ==========================================
// 4. SERVICE PROVIDER APPROVAL HOOKS (JOB PLUG)
// ==========================================

/** Hook to fetch pending service provider profiles */
export function usePendingServiceProviders(
  params: { page?: number; limit?: number } = {}
) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.pendingServiceProviders(params),
    queryFn: () => adminService.getPendingServiceProviders(params),
  });
}

/** Hook to review (approve/reject) service provider profile */
export function useReviewServiceProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewServiceProviderPayload;
    }) => adminService.reviewServiceProvider(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "service-providers"],
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

// ==========================================
// 5. REPORTING & MODERATION QUEUE HOOKS
// ==========================================

/** Hook to list moderation reports */
export function useAdminReports(params: ModerationReportFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.reports(params),
    queryFn: () => adminService.getReports(params),
  });
}

/** Hook to fetch 360 detail of a moderation report */
export function useAdminReportDetails(reportId: string) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.report(reportId),
    queryFn: () => adminService.getReportById(reportId),
    enabled: Boolean(reportId),
  });
}

/** Hook to add an investigation note to a report */
export function useAddReportNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: AddReportNotePayload;
    }) => adminService.addReportNote(reportId, payload),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.report(reportId),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });
}

/** Hook to resolve a moderation report */
export function useResolveReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: ResolveReportPayload;
    }) => adminService.resolveReport(reportId, payload),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.report(reportId),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });
}

/** Hook to assign a moderation report to an admin */
export function useAssignReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: AssignReportPayload;
    }) => adminService.assignReport(reportId, payload),
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.report(reportId),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });
}

// ==========================================
// 6. REVIEW MODERATION HOOKS
// ==========================================

/** Hook to list flagged reviews */
export function useFlaggedReviews(
  params: { page?: number; limit?: number } = {}
) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.flaggedReviews(params),
    queryFn: () => adminService.getFlaggedReviews(params),
  });
}

/** Hook to clear/unflag a flagged review */
export function useUnflagReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => adminService.unflagReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "reviews", "flagged"] });
    },
  });
}

/** Hook to delete a flagged review */
export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => adminService.deleteReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
  });
}

// ==========================================
// 7. WITHDRAWAL FEE SETUP HOOKS
// ==========================================

/** Hook to fetch withdrawal fee settings */
export function useWithdrawalFeeSettings() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.withdrawalFee,
    queryFn: () => adminService.getWithdrawalFeeSettings(),
  });
}

/** Hook to update withdrawal fee settings */
export function useUpdateWithdrawalFeeSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateWithdrawalFeePayload) =>
      adminService.updateWithdrawalFeeSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.withdrawalFee,
      });
    },
  });
}

/** Hook to fetch inspection fee settings */
export function useInspectionFeeSettings() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.inspectionFee,
    queryFn: () => adminService.getInspectionFeeSettings(),
  });
}

/** Hook to update inspection fee settings */
export function useUpdateInspectionFeeSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateInspectionFeePayload) =>
      adminService.updateInspectionFeeSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.inspectionFee,
      });
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingServices,
      });
    },
  });
}

// ==========================================
// 8. DYNAMIC BILLING & STATE PRICING HOOKS
// ==========================================

/** Hook to fetch platform services */
export function useBillingServices() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.billingServices,
    queryFn: () => adminService.getBillingServices(),
  });
}

/** Hook to toggle platform service monetization killswitch */
export function useToggleServiceMonetization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      serviceCode,
      payload,
    }: {
      serviceCode: string;
      payload: ToggleServiceMonetizationPayload;
    }) => adminService.toggleServiceMonetization(serviceCode, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingServices,
      });
    },
  });
}

/** Hook to update freemium rules for a platform service */
export function useUpdateServiceFreemiumRules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      serviceCode,
      payload,
    }: {
      serviceCode: string;
      payload: UpdateFreemiumRulesPayload;
    }) => adminService.updateServiceFreemiumRules(serviceCode, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingServices,
      });
    },
  });
}

/** Hook to list all dynamic billing plans */
export function useBillingPlans() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.billingPlans,
    queryFn: () => adminService.getBillingPlans(),
  });
}

/** Hook to create a dynamic billing plan */
export function useCreateBillingPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBillingPlanPayload) =>
      adminService.createBillingPlan(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingPlans,
      });
    },
  });
}

/** Hook to fetch state price overrides for a plan */
export function usePlanStatePrices(planId: string) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.planPrices(planId),
    queryFn: () => adminService.getStatePrices(planId),
    enabled: Boolean(planId),
  });
}

/** Hook to set state price override */
export function useSetStatePrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      planId,
      state,
      payload,
    }: {
      planId: string;
      state: string;
      payload: SetStatePricePayload;
    }) => adminService.setStatePrice(planId, state, payload),
    onSuccess: (_, { planId }) => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.planPrices(planId),
      });
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingPlans,
      });
    },
  });
}

/** Hook to delete state price override */
export function useDeleteStatePrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planId, state }: { planId: string; state: string }) =>
      adminService.deleteStatePrice(planId, state),
    onSuccess: (_, { planId }) => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.planPrices(planId),
      });
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.billingPlans,
      });
    },
  });
}

// ==========================================
// 9. INSPECTION SLOTS HOOKS
// ==========================================

/** Hook to create single inspection slot */
export function useCreateSingleSlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: CreateSingleSlotPayload;
    }) => adminService.createSingleSlot(propertyId, payload),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.slots(propertyId) });
    },
  });
}

/** Hook to create batch inspection slots */
export function useCreateBatchSlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: CreateBatchSlotsPayload;
    }) => adminService.createBatchSlots(propertyId, payload),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.slots(propertyId) });
    },
  });
}

/** Hook to send admin batch push notification */
export function useSendPushBatch() {
  return useMutation({
    mutationFn: (payload: PushBatchNotificationPayload) =>
      adminService.sendPushBatch(payload),
  });
}

/** Hook to onboard/provision internal staff account (Admin only) */
export function useOnboardStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: OnboardStaffPayload) => adminService.onboardStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    },
  });
}

// ==========================================
// 11. APP VERSION MANAGEMENT HOOKS
// ==========================================

/** Hook to fetch current platform-wide mobile app version configuration */
export function useAppVersion() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.appVersion,
    queryFn: () => adminService.getAppVersion(),
  });
}

/** Hook to partially update mobile app version configuration (Super Admin only) */
export function useUpdateAppVersion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAppVersionPayload) => adminService.updateAppVersion(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.appVersion });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    },
  });
}

// ==========================================
// 12. INSPECTION REFUNDS HOOKS
// ==========================================

export function useInspectionRefunds(params: InspectionRefundsFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.inspectionRefunds(params),
    queryFn: () => adminService.getInspectionRefunds(params),
    allowedRoles: ["admin", "accountant"],
  });
}

export function useReviewInspectionRefund() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      inspectionId,
      payload,
    }: {
      inspectionId: string;
      payload: ReviewInspectionRefundPayload;
    }) => adminService.reviewInspectionRefund(inspectionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "inspection-refunds"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "ledger"] });
    },
  });
}

// ==========================================
// 13. CUSTOMER SUPPORT DESK HOOKS
// ==========================================

export function useSupportTickets(params: SupportTicketsFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.supportTickets(params),
    queryFn: () => adminService.getSupportTickets(params),
    allowedRoles: ["admin", "customer_support"],
    refetchInterval: 10_000,
  });
}

export function useSupportTicketDetail(ticketId: string) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.supportTicket(ticketId),
    queryFn: () => adminService.getSupportTicketById(ticketId),
    enabled: Boolean(ticketId),
    allowedRoles: ["admin", "customer_support"],
    refetchInterval: 4_000,
  });
}

export function useClaimSupportTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: string) => adminService.claimSupportTicket(ticketId),
    onSuccess: (_, ticketId) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.supportTicket(ticketId) });
    },
  });
}

export function useAssignSupportTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: AssignSupportTicketPayload;
    }) => adminService.assignSupportTicket(ticketId, payload),
    onSuccess: (_, { ticketId }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.supportTicket(ticketId) });
    },
  });
}

export function useUpdateSupportAvailability() {
  return useMutation({
    mutationFn: (status: SupportAvailabilityStatus) =>
      adminService.updateSupportAvailability(status),
  });
}

export function useReplySupportTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: ReplySupportTicketPayload;
    }) => adminService.replySupportTicket(ticketId, payload),
    onSuccess: (_, { ticketId }) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.supportTicket(ticketId) });
      queryClient.invalidateQueries({ queryKey: ["admin", "support-tickets"] });
    },
  });
}

export function useUpdateSupportTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: UpdateSupportTicketStatusPayload;
    }) => adminService.updateSupportTicketStatus(ticketId, payload),
    onSuccess: (_, { ticketId }) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.supportTicket(ticketId) });
      queryClient.invalidateQueries({ queryKey: ["admin", "support-tickets"] });
    },
  });
}

// ==========================================
// 14. PROPERTY MODERATION HOOKS
// ==========================================

export function useAdminProperties(params: AdminPropertiesFilterParams = {}) {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.adminProperties(params),
    queryFn: () => adminService.getAdminProperties(params),
  });
}

export function useFlagAdminProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: FlagAdminPropertyPayload;
    }) => adminService.flagAdminProperty(propertyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useDeleteAdminProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: DeleteAdminPropertyPayload;
    }) => adminService.deleteAdminProperty(propertyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

// ==========================================
// 15. LEGAL DOCUMENT PRICING & CONVENIENCE FEE
// ==========================================

export function useAdminDocumentPricing() {
  return useProtectedQuery({
    queryKey: ADMIN_QUERY_KEYS.legalDocumentPricing,
    queryFn: () => adminService.getAdminDocumentPricing(),
  });
}

export function useUpsertAdminDocumentPricing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertDocumentPricingPayload) =>
      adminService.upsertAdminDocumentPricing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.legalDocumentPricing });
    },
  });
}

export function useUpdateLegalConvenienceFee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLegalConvenienceFeePayload) =>
      adminService.updateLegalConvenienceFee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.legalDocumentPricing });
    },
  });
}

function useProtectedQuery<T>(options: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
  enabled?: boolean;
  allowedRoles?: readonly PortalStaffRole[];
  refetchInterval?: number | false;
}) {
  const { session, user } = useAuth();
  const allowedRoles = options.allowedRoles ?? (["admin"] as const);
  const roleAllowed = Boolean(user && allowedRoles.includes(user.role));
  return useQuery(
    adminQueryOptions(
      {
        queryKey: options.queryKey,
        queryFn: options.queryFn,
        enabled: (options.enabled ?? true) && roleAllowed,
        ...(options.refetchInterval !== undefined
          ? { refetchInterval: options.refetchInterval, refetchIntervalInBackground: false }
          : {}),
      },
      session.key
    )
  );
}
