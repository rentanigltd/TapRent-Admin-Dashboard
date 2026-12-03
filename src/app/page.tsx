"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import {
  useAdminStats,
  useAdminUsers,
  useAuditLogs,
  useUpdateUserRole,
  useUpdateUserStatus,
  useVerifyUserKyc,
  useAssignReferralCode,
  useCreateBatchSlots,
} from "@/hooks/useAdminApi";
import { AccountRole, AccountStatus, VerifyUserPayload } from "@/types/admin";
import { Sidebar, DashboardTab } from "@/components/admin/Sidebar";
import { Header } from "@/components/admin/Header";
import { StatsGrid } from "@/components/admin/StatsGrid";
import { UserManagementTable } from "@/components/admin/UserManagementTable";
import { UserFiltersBar } from "@/components/admin/UserFiltersBar";
import { KycVerificationQueue } from "@/components/admin/KycVerificationQueue";
import { InspectionSlotsForm } from "@/components/admin/InspectionSlotsForm";
import { AuditLogsView } from "@/components/admin/AuditLogsView";
import { OnboardStaffView } from "@/components/admin/OnboardStaffView";
import { ChangePasswordView } from "@/components/admin/ChangePasswordView";
import { FeeSettingsView } from "@/components/admin/FeeSettingsView";
import { BillingManagementView } from "@/components/admin/BillingManagementView";
import { ServiceProviderApprovalsView } from "@/components/admin/ServiceProviderApprovalsView";
import { FinanceOverviewView } from "@/components/finance/FinanceOverviewView";
import { FinanceWalletsView } from "@/components/finance/FinanceWalletsView";
import { FinanceTransactionsView } from "@/components/finance/FinanceTransactionsView";
import { AccountantProfileView } from "@/components/finance/AccountantProfileView";
import { Toast, ToastMessage } from "@/components/admin/Toast";

export default function AdminDashboardPage() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AdminDashboardContent /> : null;
}

function getDefaultTabForRole(role?: string, mustChangePassword?: boolean): DashboardTab {
  if (mustChangePassword) return "security";
  if (role === "accountant") return "finance";
  if (role === "legal_practitioner") return "legal";
  return "overview";
}

function AdminDashboardContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const canAccessFinance = user?.role === "accountant" || user?.role === "admin";
  const [activeTab, setActiveTab] = useState<DashboardTab>(() =>
    getDefaultTabForRole(user?.role, user?.must_change_password)
  );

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
    try {
      await createBatchSlotsMutation.mutateAsync({
        propertyId,
        payload: {
          date: slotDate,
          start_time: startTime,
          end_time: endTime,
          slot_duration_minutes: slotDuration,
          break_duration_minutes: 0,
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
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Toast Feedback Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Left Navigation Sidebar Component */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingKycCount={stats.pending_kyc_count}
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
        />

        {/* Dashboard Body */}
        <div className="p-8 space-y-8 flex-1">
          {/* Verification Alert Banner */}
          {(!user?.is_phone_verified ||
            statsData?.error?.includes("verification") ||
            usersData?.error?.includes("verification")) && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900 font-medium shadow-xs">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900">
                    Account Verification Required
                  </p>
                  <p className="text-amber-800 mt-0.5">
                    Your admin account requires phone/email OTP verification to view live metrics.
                  </p>
                </div>
              </div>
              <Link
                href="/verify-otp"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors cursor-pointer shrink-0"
              >
                Verify Account Now
              </Link>
            </div>
          )}

          {/* Top Banner */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {activeTab === "overview" && "Super Admin Control Center"}
                {activeTab === "users" && "User Directory & Account Controls"}
                {activeTab === "staff" && "Internal Staff Onboarding"}
                {activeTab === "verifications" && "KYC & Identity Verifications"}
                {activeTab === "artisans" && "Service Provider Approvals"}
                {activeTab === "fees" && "Platform Fee Configuration"}
                {activeTab === "billing" && "Dynamic Billing, Plans & Pricing"}
                {activeTab === "slots" && "Property Inspection Schedules"}
                {activeTab === "audit" && "System Audit Trails"}
                {activeTab === "finance" && "Finance & Accounting Overview"}
                {activeTab === "finance-wallets" && "User Wallets & Freeze Controls"}
                {activeTab === "finance-transactions" && "Financial Transactions & Reconciliation"}
                {activeTab === "finance-profile" && "Accountant Profile"}
                {activeTab === "legal" && "Legal Practitioner Review Suite"}
                {activeTab === "security" && "Account Security"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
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
                {activeTab === "slots" &&
                  "Generate and configure bulk booking slots for physical property inspections."}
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
                  "Role-scoped workspace for TAPRENT Legal document vetting and stamping."}
                {activeTab === "security" &&
                  "Manage your TAPRENT staff password and keep your session credentials secure."}
              </p>
            </div>
            {isAdmin && (
              <div className="flex gap-3">
                <button
                  onClick={handleRefresh}
                  className="flex items-center gap-2 px-4 py-2 bg-[#0F3D26] hover:bg-[#1A5C3A] rounded-lg text-xs font-semibold text-white shadow-xs transition-all cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> Refresh Live Metrics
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

          {/* Inspection Slots Batch Creation Form Component */}
          {isAdmin && activeTab === "slots" && (
            <InspectionSlotsForm
              propertyId={propertyId}
              setPropertyId={setPropertyId}
              slotDate={slotDate}
              setSlotDate={setSlotDate}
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

          {/* Legal Practitioner Role-Scoped Workspace (Phase 4 will mount full /legal/* views) */}
          {user?.role === "legal_practitioner" && activeTab === "legal" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-2">
              <h3 className="text-base font-bold text-slate-900">
                Welcome, {user.full_name}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                Your Legal Practitioner session is verified and isolated from Super Admin endpoints.
                The full Legal Review Suite (Profile, Open Review Queue, Document 360 Review,
                Approve &amp; Stamp, and Disapprove) is queued for Phase 4.
              </p>
            </div>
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
