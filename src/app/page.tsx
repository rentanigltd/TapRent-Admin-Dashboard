"use client";

import { AppVersionView } from "@/components/admin/AppVersionView";
import { AuditLogsView } from "@/components/admin/AuditLogsView";
import { BillingManagementView } from "@/components/admin/BillingManagementView";
import { ChangePasswordView } from "@/components/admin/ChangePasswordView";
import { FeeSettingsView } from "@/components/admin/FeeSettingsView";
import { Header } from "@/components/admin/Header";
import { InspectionRefundsView } from "@/components/admin/InspectionRefundsView";
import { InspectionSlotsForm } from "@/components/admin/InspectionSlotsForm";
import { KycVerificationQueue } from "@/components/admin/KycVerificationQueue";
import { ModerationHubView } from "@/components/admin/ModerationHubView";
import { OnboardStaffView } from "@/components/admin/OnboardStaffView";
import { PushBroadcastView } from "@/components/admin/PushBroadcastView";
import { ServiceProviderApprovalsView } from "@/components/admin/ServiceProviderApprovalsView";
import { DashboardTab, Sidebar } from "@/components/admin/Sidebar";
import { StatsGrid } from "@/components/admin/StatsGrid";
import { SupportDeskView } from "@/components/admin/SupportDeskView";
import { SystemLedgerView } from "@/components/admin/SystemLedgerView";
import { Toast, ToastMessage } from "@/components/admin/Toast";
import { UserFiltersBar } from "@/components/admin/UserFiltersBar";
import { UserManagementTable } from "@/components/admin/UserManagementTable";
import { AccountantProfileView } from "@/components/finance/AccountantProfileView";
import { FinanceOverviewView } from "@/components/finance/FinanceOverviewView";
import { FinanceTransactionsView } from "@/components/finance/FinanceTransactionsView";
import { FinanceWalletsView } from "@/components/finance/FinanceWalletsView";
import { LegalProfileView } from "@/components/legal/LegalProfileView";
import { LegalReviewQueueView } from "@/components/legal/LegalReviewQueueView";
import {
  useAdminStats,
  useAdminUsers,
  useAssignReferralCode,
  useAuditLogs,
  useCreateBatchSlots,
  useUpdateUserRole,
  useUpdateUserStatus,
  useVerifyUserKyc,
} from "@/hooks/useAdminApi";
import { useAuth } from "@/providers/AuthProvider";
import { AccountRole, AccountStatus, VerifyUserPayload } from "@/types/admin";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";

export default function AdminDashboardPage() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AdminDashboardContent /> : null;
}

function getDefaultTabForRole(role?: string, mustChangePassword?: boolean): DashboardTab {
  if (mustChangePassword) return "security";
  if (role === "accountant") return "finance";
  if (role === "legal_practitioner") return "legal";
  if (role === "customer_support") return "support";
  return "overview";
}

function AdminDashboardContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const canAccessFinance = user?.role === "accountant" || user?.role === "admin";
  const canAccessLegal = user?.role === "legal_practitioner" || user?.role === "admin";
  const canAccessSupport = user?.role === "customer_support" || user?.role === "admin";
  const [activeTab, setActiveTab] = useState<DashboardTab>(() =>
    getDefaultTabForRole(user?.role, user?.must_change_password)
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Filters & Pagination State
  const [roleFilter, setRoleFilter] = useState<AccountRole | "">("");
  const [statusFilter, setStatusFilter] = useState<AccountStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Toast Notification State
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (type: "success" | "error" | "info", message: string) => {
    setToast({ id: String(Date.now()), type, message });
  };

  // Slots Batch Form State
  const [propertyId, setPropertyId] = useState("");
  const [slotDate, setSlotDate] = useState("");
  const [slotEndDate, setSlotEndDate] = useState("");
  const [excludeWeekends, setExcludeWeekends] = useState(true);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("15:00");
  const [slotDuration, setSlotDuration] = useState(30);

  // React Query Hooks
  const {
    data: statsData,
    isLoading: isLoadingStats,
    refetch: refetchStats,
  } = useAdminStats();

  const {
    data: usersData,
    isLoading: isLoadingUsers,
    refetch: refetchUsers,
  } = useAdminUsers({
    role: roleFilter || undefined,
    status: statusFilter || undefined,
    search: searchQuery.trim() || undefined,
    page,
    limit: pageSize,
  });

  const { data: auditLogsData, isLoading: isLoadingLogs } = useAuditLogs();

  const updateUserRoleMutation = useUpdateUserRole();
  const updateUserStatusMutation = useUpdateUserStatus();
  const verifyUserKycMutation = useVerifyUserKyc();
  const assignReferralCodeMutation = useAssignReferralCode();
  const createBatchSlotsMutation = useCreateBatchSlots();

  const stats = statsData?.data || {
    total_users: 0,
    total_properties: 0,
    active_landlords: 0,
    active_tenants: 0,
    active_agents: 0,
    service_providers: 0,
    pending_kyc_count: 0,
    escrow_volume_naira: 0,
  };

  const usersList = usersData?.data?.users || [];
  const totalUsers = usersData?.data?.total || 0;
  const totalPages = usersData?.data?.total_pages || 1;
  const auditLogs = auditLogsData?.data || [];

  // Handlers with Toast Feedback
  const handleRoleChange = async (
    userId: string,
    newRole: AccountRole,
    reason?: string
  ) => {
    try {
      await updateUserRoleMutation.mutateAsync({ userId, role: newRole, reason });
      showToast("success", `User role updated to ${newRole.replace("_", " ")} successfully.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      showToast("error", `Failed to update role: ${message}`);
      throw err;
    }
  };

  const handleStatusChange = async (
    userId: string,
    newStatus: AccountStatus,
    reason?: string
  ) => {
    try {
      await updateUserStatusMutation.mutateAsync({
        userId,
        status: newStatus,
        reason,
      });
      showToast("success", `User status updated to ${newStatus.toUpperCase()} successfully.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      showToast("error", `Failed to update status: ${message}`);
      throw err;
    }
  };

  const handleReferralChange = async (
    userId: string,
    referralCode: string,
    reason?: string
  ) => {
    try {
      await assignReferralCodeMutation.mutateAsync({
        userId,
        payload: { referral_code: referralCode, reason },
      });
      showToast("success", `Custom referral code "${referralCode}" assigned successfully.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      showToast("error", `Failed to assign referral code: ${message}`);
      throw err;
    }
  };

  const handleKycVerification = async (
    userId: string,
    payload: VerifyUserPayload
  ) => {
    try {
      await verifyUserKycMutation.mutateAsync({ userId, payload });
      const actionText = payload.action === "approve" ? "approved" : "rejected";
      showToast("success", `User KYC application ${actionText} successfully.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      showToast("error", `Failed to process KYC: ${message}`);
      throw err;
    }
  };

  const handleCreateBatchSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPropId = propertyId.trim();
    if (!cleanPropId) {
      showToast("error", "Please enter a valid Property ID.");
      return;
    }
    if (!slotDate) {
      showToast("error", "Please select a start date.");
      return;
    }
    const effectiveEndDate = slotEndDate || slotDate;
    if (effectiveEndDate < slotDate) {
      showToast("error", "End date cannot be earlier than start date.");
      return;
    }
    try {
      await createBatchSlotsMutation.mutateAsync({
        propertyId: cleanPropId,
        payload: {
          start_date: slotDate,
          end_date: effectiveEndDate,
          start_time: startTime,
          end_time: endTime,
          slot_duration_minutes: slotDuration,
          break_duration_minutes: 0,
          exclude_weekends: excludeWeekends,
        },
      });
      showToast("success", "Inspection slots batch created successfully!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      showToast("error", `Error creating inspection slots: ${message}`);
    }
  };

  const handleRefresh = () => {
    refetchStats();
    refetchUsers();
    showToast("info", "Dashboard data refreshed.");
  };

  const handleResetFilters = () => {
    setRoleFilter("");
    setStatusFilter("");
    setSearchQuery("");
    setPage(1);
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Toast Feedback Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Left Navigation Sidebar Component */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingKycCount={stats.pending_kyc_count ?? stats.verifications?.pending ?? 0}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header Navbar Component */}
        <Header
          searchQuery={searchQuery}
          setSearchQuery={(q) => {
            setSearchQuery(q);
            setPage(1);
          }}
          onRefresh={handleRefresh}
          onOpenMobileMenu={() => setMobileNavOpen(true)}
        />

        {/* Dashboard Body */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8 flex-1 max-w-[1600px] w-full mx-auto">
          {/* Verification Alert Banner */}
          {(!user?.is_phone_verified ||
            statsData?.error?.includes("verification") ||
            usersData?.error?.includes("verification")) && (
              <div className="p-4 bg-accent-pale border border-accent/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink font-medium">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2 rounded-xl bg-accent/15 text-accent-dark shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">
                      Account Verification Required
                    </p>
                    <p className="text-slate mt-0.5">
                      Your staff account requires phone/email OTP verification to view live metrics.
                    </p>
                  </div>
                </div>
                <Link
                  href="/verify-otp"
                  className="inline-flex h-10 items-center justify-center px-4 bg-accent hover:bg-accent-dark text-white font-semibold rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  Verify Account Now
                </Link>
              </div>
            )}

          {/* Top Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                {activeTab === "overview" && "Super Admin Control Center"}
                {activeTab === "users" && "User Directory & Account Controls"}
                {activeTab === "staff" && "Internal Staff Onboarding"}
                {activeTab === "verifications" && "KYC & Identity Verifications"}
                {activeTab === "artisans" && "Service Provider Approvals"}
                {activeTab === "fees" && "Platform Fee Configuration"}
                {activeTab === "billing" && "Dynamic Billing, Plans & Pricing"}
                {activeTab === "moderation" && "Trust, Safety & Moderation"}
                {activeTab === "ledger" && "System Financial Ledger"}
                {activeTab === "push" && "Batch Push Notifications"}
                {activeTab === "app-version" && "Mobile App Version Control"}
                {activeTab === "slots" && "Property Inspection Schedules"}
                {activeTab === "inspection-refunds" && "Inspection Refund Reviews"}
                {activeTab === "support" && "Customer Support Desk"}
                {activeTab === "audit" && "System Audit Trails"}
                {activeTab === "finance" && "Finance & Accounting Overview"}
                {activeTab === "finance-wallets" && "User Wallets & Freeze Controls"}
                {activeTab === "finance-transactions" && "Financial Transactions & Reconciliation"}
                {activeTab === "finance-profile" && "Accountant Profile"}
                {activeTab === "legal" && "Legal Practitioner Review Queue"}
                {activeTab === "legal-profile" && "Legal Practitioner Credentials"}
                {activeTab === "security" && "Account Security"}
              </h2>
              <p className="text-xs sm:text-sm text-slate mt-1">
                {activeTab === "overview" &&
                  "Real-time overview of users, verification requests, and property inspection schedules."}
                {activeTab === "users" &&
                  "Search registered accounts, modify roles, enforce account status, and assign custom referral codes."}
                {activeTab === "staff" &&
                  "Provision new Admin, Accountant, and Legal Practitioner accounts for the TAPRENT Staff Portal."}
                {activeTab === "verifications" &&
                  "Inspect submitted government ID credentials, verify documents, and record dispute notes."}
                {activeTab === "artisans" &&
                  "Approve or reject pending service provider applications and verify trade certifications."}
                {activeTab === "fees" &&
                  "Configure withdrawal platform fees and inspection commission percentages, minimums, and caps."}
                {activeTab === "billing" &&
                  "Manage platform service monetization kill-switches, freemium rules, billing plans, and state pricing."}
                {activeTab === "moderation" &&
                  "Investigate user/property moderation reports, add notes, resolve cases, and moderate flagged reviews."}
                {activeTab === "ledger" &&
                  "Inspect system-wide credit and debit ledger history across all TAPRENT accounts."}
                {activeTab === "push" &&
                  "Broadcast targeted push and in-app notifications by role, user IDs, or platform-wide."}
                {activeTab === "app-version" &&
                  "Manage published mobile versions, minimum supported builds, force-update policy, release notes, and store links."}
                {activeTab === "slots" &&
                  "Generate and configure bulk booking slots for physical property inspections."}
                {activeTab === "inspection-refunds" &&
                  "Review tenant inspection refund requests and approve wallet-only refunds when inspections did not take place."}
                {activeTab === "support" &&
                  "Claim tickets from the support pool, communicate with users, and resolve customer inquiries."}
                {activeTab === "audit" &&
                  "Review immutable system logs for administrative security actions."}
                {activeTab === "finance" &&
                  "Live treasury balances, escrow totals, and read-only fee schedule."}
                {activeTab === "finance-wallets" &&
                  "Inspect user wallets, freeze or unfreeze accounts with audit justifications, and review freeze logs."}
                {activeTab === "finance-transactions" &&
                  "Search transactions, verify Paystack/wallet reconciliation, retry failed payouts, and export CSV."}
                {activeTab === "finance-profile" &&
                  "Manage your accountant credentials, staff ID, certification, and office details."}
                {activeTab === "legal" &&
                  "Vet submitted legal notices and agreements, inspect audit history, and apply official stamps."}
                {activeTab === "legal-profile" &&
                  "Maintain your NBA bar number, law firm details, signature, and official stamp seal."}
                {activeTab === "security" &&
                  "Manage your TAPRENT staff password and keep your session credentials secure."}
              </p>
            </div>
            {isAdmin && (
              <div className="flex gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="tr-btn-primary inline-flex h-10 items-center gap-2 px-4 text-xs cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" /> Refresh Live Metrics
                </button>
              </div>
            )}
          </div>

          {/* Metric Stats Cards Grid Component */}
          {isAdmin && activeTab === "overview" && (
            <StatsGrid stats={stats} isLoading={isLoadingStats} />
          )}

          {/* User Management View */}
          {isAdmin && (activeTab === "overview" || activeTab === "users") && (
            <div className="space-y-4">
              {activeTab === "users" && (
                <UserFiltersBar
                  searchQuery={searchQuery}
                  setSearchQuery={(q) => {
                    setSearchQuery(q);
                    setPage(1);
                  }}
                  roleFilter={roleFilter}
                  setRoleFilter={(r) => {
                    setRoleFilter(r);
                    setPage(1);
                  }}
                  statusFilter={statusFilter}
                  setStatusFilter={(s) => {
                    setStatusFilter(s);
                    setPage(1);
                  }}
                  onReset={handleResetFilters}
                />
              )}

              <UserManagementTable
                usersList={usersList}
                isLoadingUsers={isLoadingUsers}
                currentPage={page}
                totalPages={totalPages}
                totalUsers={totalUsers}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setPage(1);
                }}
                onRoleChange={handleRoleChange}
                onStatusChange={handleStatusChange}
                onReferralChange={handleReferralChange}
                onKycVerification={handleKycVerification}
              />
            </div>
          )}

          {/* Admin-Only Staff Onboarding Tab */}
          {isAdmin && activeTab === "staff" && (
            <OnboardStaffView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Dedicated KYC Verification Tab */}
          {isAdmin && activeTab === "verifications" && (
            <KycVerificationQueue
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Service Provider Approvals Tab (B-12) */}
          {isAdmin && activeTab === "artisans" && (
            <ServiceProviderApprovalsView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Platform Fee Settings Tab (B-03) */}
          {isAdmin && activeTab === "fees" && (
            <FeeSettingsView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Dynamic Billing, Plans & Freemium Rules Tab (B-04) */}
          {isAdmin && activeTab === "billing" && (
            <BillingManagementView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Moderation Reports & Flagged Reviews Tab */}
          {isAdmin && activeTab === "moderation" && (
            <ModerationHubView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* System Ledger Tab */}
          {isAdmin && activeTab === "ledger" && <SystemLedgerView />}

          {/* Admin Batch Push Notifications Tab */}
          {isAdmin && activeTab === "push" && (
            <PushBroadcastView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Mobile App Version Control Tab */}
          {isAdmin && activeTab === "app-version" && (
            <AppVersionView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Inspection Slots Batch Creation Form Component */}
          {isAdmin && activeTab === "slots" && (
            <InspectionSlotsForm
              propertyId={propertyId}
              setPropertyId={setPropertyId}
              slotDate={slotDate}
              setSlotDate={setSlotDate}
              slotEndDate={slotEndDate}
              setSlotEndDate={setSlotEndDate}
              excludeWeekends={excludeWeekends}
              setExcludeWeekends={setExcludeWeekends}
              startTime={startTime}
              setStartTime={setStartTime}
              endTime={endTime}
              setEndTime={setEndTime}
              slotDuration={slotDuration}
              setSlotDuration={setSlotDuration}
              onSubmit={handleCreateBatchSlots}
              isPending={createBatchSlotsMutation.isPending}
            />
          )}

          {/* Inspection Refund Reviews (Admin & Accountant) */}
          {canAccessFinance && activeTab === "inspection-refunds" && (
            <InspectionRefundsView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Customer Support Desk (Admin & Customer Support Staff) */}
          {canAccessSupport && activeTab === "support" && (
            <SupportDeskView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* System Audit Logs List Component */}
          {isAdmin && (activeTab === "overview" || activeTab === "audit") && (
            <AuditLogsView auditLogs={auditLogs} isLoadingLogs={isLoadingLogs} />
          )}

          {/* Finance & Accounting Workspace (Accountant & Admin) */}
          {canAccessFinance && activeTab === "finance" && <FinanceOverviewView />}

          {canAccessFinance && activeTab === "finance-wallets" && (
            <FinanceWalletsView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {canAccessFinance && activeTab === "finance-transactions" && (
            <FinanceTransactionsView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {user?.role === "accountant" && activeTab === "finance-profile" && (
            <AccountantProfileView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Legal Practitioner Review Suite (Legal Practitioner & Admin) */}
          {canAccessLegal && activeTab === "legal" && (
            <LegalReviewQueueView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {user?.role === "legal_practitioner" && activeTab === "legal-profile" && (
            <LegalProfileView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}

          {/* Account Security / Change Password (All Portal Staff Roles) */}
          {activeTab === "security" && (
            <ChangePasswordView
              onSuccessToast={(msg) => showToast("success", msg)}
              onErrorToast={(msg) => showToast("error", msg)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
