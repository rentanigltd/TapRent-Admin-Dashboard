"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  UserX,
  AlertTriangle,
  Tag,
  Eye,
  FileCheck,
} from "lucide-react";
import { AccountRole, AccountStatus, AdminUser, VerifyUserPayload } from "@/types/admin";
import { PaginationBar } from "@/components/admin/PaginationBar";
import { UserDetailDrawer } from "@/components/admin/UserDetailDrawer";
import { UserActionModal, UserActionType } from "@/components/admin/UserActionModal";
import { KycReviewModal } from "@/components/admin/KycReviewModal";

interface UserManagementTableProps {
  usersList: AdminUser[];
  isLoadingUsers: boolean;
  currentPage: number;
  totalPages: number;
  totalUsers: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRoleChange: (userId: string, newRole: AccountRole, reason?: string) => Promise<void>;
  onStatusChange: (userId: string, newStatus: AccountStatus, reason?: string) => Promise<void>;
  onReferralChange: (userId: string, referralCode: string, reason?: string) => Promise<void>;
  onKycVerification: (userId: string, payload: VerifyUserPayload) => Promise<void>;
}

export function UserManagementTable({
  usersList,
  isLoadingUsers,
  currentPage,
  totalPages,
  totalUsers,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRoleChange,
  onStatusChange,
  onReferralChange,
  onKycVerification,
}: UserManagementTableProps) {
  // Modal & Drawer State
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<UserActionType | null>(null);
  const [kycModalOpen, setKycModalOpen] = useState(false);

  // Always resolve the freshest user record from usersList after mutations/refetches
  const activeSelectedUser = selectedUser
    ? usersList.find((u) => u.id === selectedUser.id) ?? selectedUser
    : null;

  const handleOpenAction = (user: AdminUser, type: UserActionType) => {
    setSelectedUser(user);
    setActionType(type);
    setActionModalOpen(true);
  };

  const handleOpenDrawer = (user: AdminUser) => {
    setSelectedUser(user);
    setDrawerOpen(true);
  };

  const handleOpenKycModal = (user: AdminUser) => {
    setSelectedUser(user);
    setKycModalOpen(true);
  };

  const roleBadgeStyles: Record<AccountRole, string> = {
    admin: "bg-purple-100 text-purple-800 border-purple-200",
    accountant: "bg-teal-100 text-teal-800 border-teal-200",
    legal_practitioner: "bg-rose-100 text-rose-800 border-rose-200",
    customer_support: "bg-sky-100 text-sky-800 border-sky-200",
    landlord: "bg-blue-100 text-blue-800 border-blue-200",
    tenant: "bg-emerald-100 text-brand-dark border-brand/25",
    agent: "bg-amber-100 text-amber-800 border-amber-200",
    service_provider: "bg-indigo-100 text-indigo-800 border-indigo-200",
  };

  const statusBadgeStyles: Record<AccountStatus, string> = {
    active: "bg-brand-pale text-brand border-brand/25 hover:bg-emerald-100",
    suspended: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
    deactivated: "bg-subtle text-charcoal border-input-border hover:bg-muted",
    flagged: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100",
    banned: "bg-red-100 text-red-800 border-red-300 hover:bg-red-200",
  };

  return (
    <>
      <div className="tr-card overflow-hidden">
        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas border-b border-hairline text-slate font-semibold uppercase tracking-wider">
                <th className="p-4">User Details</th>
                <th className="p-4">Role</th>
                <th className="p-4">KYC Status</th>
                <th className="p-4">Account Status</th>
                <th className="p-4">Referral Code</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline font-medium">
              {isLoadingUsers ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-silver">
                    <div className="flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 animate-spin text-emerald-600" />
                      Loading user accounts...
                    </div>
                  </td>
                </tr>
              ) : usersList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-silver">
                    No user records found matching criteria.
                  </td>
                </tr>
              ) : (
                usersList.map((user) => (
                  <tr key={user.id} className="hover:bg-subtle/80 transition-colors">
                    {/* User Details */}
                    <td className="p-4">
                      <div className="flex items-start gap-2.5">
                        <div
                          onClick={() => handleOpenDrawer(user)}
                          className="w-8 h-8 rounded-lg bg-subtle text-charcoal font-bold flex items-center justify-center shrink-0 cursor-pointer hover:bg-emerald-100 hover:text-brand-dark transition-colors"
                          title="Click to view full 360 profile"
                        >
                          {(user.full_name || user.email || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p
                            onClick={() => handleOpenDrawer(user)}
                            className="font-semibold text-ink hover:text-brand cursor-pointer transition-colors"
                          >
                            {user.full_name || "Unnamed User"}
                          </p>
                          <p className="text-[11px] text-ash">{user.email}</p>
                          <p className="text-[10px] text-silver font-mono">{user.phone_number}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role Badge with Change Trigger */}
                    <td className="p-4">
                      <button
                        onClick={() => handleOpenAction(user, "role")}
                        className={`px-2.5 py-1 rounded-md font-bold text-[11px] border capitalize cursor-pointer transition-opacity hover:opacity-80 ${roleBadgeStyles[user.role] || "bg-canvas text-charcoal border-hairline"}`}
                        title="Click to change role"
                      >
                        {(user.role || "renter").replace("_", " ")}
                      </button>
                    </td>

                    {/* KYC Status Indicator: Green (Verified), Yellow (Pending Review), Red (Not Verified) */}
                    <td className="p-4">
                      {user.kyc?.verification_status === "verified" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Verified
                        </span>
                      ) : user.kyc?.verification_status === "pending" ? (
                        <button
                          onClick={() => handleOpenKycModal(user)}
                          className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-900 font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-300 cursor-pointer"
                          title="Click to review pending KYC document"
                        >
                          <Clock className="w-3 h-3 text-amber-600" />
                          Pending Review
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-700 font-semibold">
                          <UserX className="w-3.5 h-3.5 text-red-500" />
                          Not Verified
                        </span>
                      )}
                    </td>

                    {/* Account Status with Change Trigger */}
                    <td className="p-4">
                      <button
                        onClick={() => handleOpenAction(user, "status")}
                        className={`px-2.5 py-1 rounded border font-semibold text-[11px] uppercase transition-colors cursor-pointer ${statusBadgeStyles[user.status] || "bg-canvas text-charcoal border-hairline"}`}
                        title="Click to change account status"
                      >
                        {user.status || "active"}
                      </button>
                    </td>

                    {/* Referral Code */}
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-charcoal font-semibold bg-canvas px-2 py-0.5 rounded border border-hairline">
                          {user.referral_code || "None"}
                        </span>
                        <button
                          onClick={() => handleOpenAction(user, "referral")}
                          className="text-silver hover:text-brand p-0.5 cursor-pointer"
                          title="Assign custom referral code"
                        >
                          <Tag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Quick Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenDrawer(user)}
                          className="p-1.5 text-ash hover:text-ink hover:bg-subtle rounded-lg transition-colors cursor-pointer"
                          title="View 360 Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenKycModal(user)}
                          className="p-1.5 text-brand hover:text-emerald-900 hover:bg-brand-pale rounded-lg transition-colors cursor-pointer"
                          title="Verify KYC"
                        >
                          <FileCheck className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenAction(user, "status")}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="Manage Status"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Bar */}
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalUsers}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>

      {/* User 360 Detail Drawer */}
      <UserDetailDrawer
        user={activeSelectedUser}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpenActionModal={(u, type) => {
          setDrawerOpen(false);
          handleOpenAction(u, type);
        }}
        onOpenKycReview={(u) => {
          setDrawerOpen(false);
          handleOpenKycModal(u);
        }}
      />

      {/* Privileged Action Confirmation Modal */}
      <UserActionModal
        user={activeSelectedUser}
        actionType={actionType}
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        onConfirmRole={onRoleChange}
        onConfirmStatus={onStatusChange}
        onConfirmReferral={onReferralChange}
      />

      {/* KYC Review & Decision Modal */}
      <KycReviewModal
        user={activeSelectedUser}
        isOpen={kycModalOpen}
        onClose={() => setKycModalOpen(false)}
        onConfirmVerification={onKycVerification}
      />
    </>
  );
}
