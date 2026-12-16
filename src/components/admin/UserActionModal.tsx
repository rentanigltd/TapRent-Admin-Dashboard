"use client";

import React, { useState } from "react";
import { X, ShieldAlert, AlertTriangle, KeyRound, Check, History, Loader2 } from "lucide-react";
import { AccountRole, AccountStatus, AdminUser } from "@/types/admin";
import { useAdminUser } from "@/hooks/useAdminApi";

export type UserActionType = "role" | "status" | "referral";

interface UserActionModalProps {
  user: AdminUser | null;
  actionType: UserActionType | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmRole: (userId: string, newRole: AccountRole, reason?: string) => Promise<void>;
  onConfirmStatus: (userId: string, newStatus: AccountStatus, reason?: string) => Promise<void>;
  onConfirmReferral: (userId: string, referralCode: string, reason?: string) => Promise<void>;
}

export function UserActionModal({
  user,
  actionType,
  isOpen,
  onClose,
  onConfirmRole,
  onConfirmStatus,
  onConfirmReferral,
}: UserActionModalProps) {
  const [selectedRole, setSelectedRole] = useState<AccountRole>(user?.role || "tenant");
  const [selectedStatus, setSelectedStatus] = useState<AccountStatus>(user?.status || "active");
  const [referralCode, setReferralCode] = useState(user?.referral_code || "");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { data: userDetailRes, isLoading: isLoadingHistory } = useAdminUser(
    isOpen && actionType === "status" && user ? user.id : ""
  );

  const recentLogs = userDetailRes?.data?.recent_audit_logs || [];
  const lastStatusLog =
    recentLogs.find((log) =>
      String(log.action || "").toLowerCase().includes("status")
    ) || recentLogs[0];

  const modalSessionKey = isOpen && user && actionType ? `${user.id}:${actionType}:${user.referral_code || ""}:${user.role}:${user.status}` : "";
  const [prevSessionKey, setPrevSessionKey] = useState("");

  if (modalSessionKey !== prevSessionKey) {
    setPrevSessionKey(modalSessionKey);
    if (isOpen && user) {
      setSelectedRole(user.role || "tenant");
      setSelectedStatus(user.status || "active");
      setReferralCode((user.referral_code || "").toUpperCase());
      setReason("");
      setErrorMsg("");
      setIsSubmitting(false);
    }
  }

  if (!isOpen || !user || !actionType) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      if (actionType === "role") {
        await onConfirmRole(user.id, selectedRole, reason.trim() || undefined);
      } else if (actionType === "status") {
        if (!reason.trim()) {
          setErrorMsg("Please provide a reason for updating the account status.");
          setIsSubmitting(false);
          return;
        }
        await onConfirmStatus(user.id, selectedStatus, reason.trim());
      } else if (actionType === "referral") {
        const normalizedCode = referralCode.trim().toUpperCase();
        if (!normalizedCode) {
          setErrorMsg("Referral code cannot be empty.");
          setIsSubmitting(false);
          return;
        }
        if (!/^[A-Z0-9_-]{3,50}$/.test(normalizedCode)) {
          setErrorMsg("Referral code must be 3–50 characters using only letters, numbers, hyphens (-), or underscores (_).");
          setIsSubmitting(false);
          return;
        }
        if (normalizedCode === (user.referral_code || "").trim().toUpperCase()) {
          setErrorMsg("Please enter a different referral code than the user's current code.");
          setIsSubmitting(false);
          return;
        }
        await onConfirmReferral(user.id, normalizedCode, reason.trim() || undefined);
      }
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-card rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-hairline">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-hairline">
          <div className="flex items-center gap-2.5">
            {actionType === "role" && <KeyRound className="w-5 h-5 text-purple-600" />}
            {actionType === "status" && <AlertTriangle className="w-5 h-5 text-amber-600" />}
            {actionType === "referral" && <Check className="w-5 h-5 text-emerald-600" />}
            <div>
              <h3 className="text-sm font-bold text-ink leading-tight">
                {actionType === "role" && "Update Account Role"}
                {actionType === "status" && "Update Account Status"}
                {actionType === "referral" && "Assign Custom Referral Code"}
              </h3>
              <p className="text-[11px] text-ash">{user.full_name} ({user.email})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-silver hover:text-charcoal p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* ACTION: Role Selection */}
          {actionType === "role" && (
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-charcoal mb-1">Select Role</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as AccountRole)}
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs font-medium focus:outline-none focus:border-brand focus:bg-card cursor-pointer"
                >
                  <option value="tenant">Tenant</option>
                  <option value="landlord">Landlord</option>
                  <option value="agent">Agent</option>
                  <option value="service_provider">Service Provider</option>
                  <option value="accountant">Accountant (Finance Staff)</option>
                  <option value="legal_practitioner">Legal Practitioner (Legal Staff)</option>
                  <option value="customer_support">Customer Support (Support Desk)</option>
                  <option value="admin">Admin (Privileged)</option>
                </select>
              </div>

              {selectedRole === "admin" && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong className="font-bold">Privilege Escalation Warning:</strong> Granting Admin access allows full system management, dispute resolutions, and platform billing overrides.
                  </p>
                </div>
              )}

              <div>
                <label className="block font-semibold text-charcoal mb-1">Reason for Role Change (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Promoted to regional property agent"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs focus:outline-none focus:border-brand focus:bg-card"
                />
              </div>
            </div>
          )}

          {/* ACTION: Status Selection */}
          {actionType === "status" && (
            <div className="space-y-3">
              {/* Last Status Change Context */}
              {isLoadingHistory ? (
                <div className="p-3 bg-canvas border border-hairline rounded-xl flex items-center gap-2 text-[11px] text-ash">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
                  <span>Loading previous status change log...</span>
                </div>
              ) : lastStatusLog ? (
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-amber-900 uppercase tracking-wider text-[10px]">
                      <History className="w-3.5 h-3.5 text-amber-600" />
                      Last Status Change Log
                    </span>
                    {(lastStatusLog.created_at || lastStatusLog.timestamp) && (
                      <span className="text-[10px] text-amber-800/80">
                        {new Date(lastStatusLog.created_at || lastStatusLog.timestamp || "").toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-amber-950 font-medium">
                    <span className="font-semibold">{lastStatusLog.action}</span>
                  </p>
                  {lastStatusLog.details && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {typeof lastStatusLog.details === "string" ? (
                        <p className="text-amber-900 break-words">
                          <span className="font-semibold">Details:</span> {lastStatusLog.details}
                        </p>
                      ) : (
                        Object.entries(lastStatusLog.details)
                          .filter(([, v]) => v !== null && v !== undefined && v !== "")
                          .map(([k, v]) => (
                            <span
                              key={k}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100/80 border border-amber-200 text-[10px] text-amber-950"
                            >
                              <strong className="capitalize">{k.replace(/_/g, " ")}:</strong>{" "}
                              {Array.isArray(v) ? v.join(", ") : String(v)}
                            </span>
                          ))
                      )}
                    </div>
                  )}
                  {lastStatusLog.admin_name && (
                    <p className="text-[10px] text-amber-800/80">
                      Changed by: {lastStatusLog.admin_name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-2.5 bg-canvas border border-hairline rounded-xl text-[11px] text-ash">
                  No previous status change history recorded for this account.
                </div>
              )}

              <div>
                <label className="block font-semibold text-charcoal mb-1">Select Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as AccountStatus)}
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs font-medium focus:outline-none focus:border-brand focus:bg-card cursor-pointer"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="deactivated">Deactivated</option>
                  <option value="flagged">Flagged</option>
                  <option value="banned">Banned</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Reason for Status Update <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Suspicious listing activity reported by tenants"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs focus:outline-none focus:border-brand focus:bg-card"
                />
              </div>
            </div>
          )}

          {/* ACTION: Referral Code */}
          {actionType === "referral" && (
            <div className="space-y-3">
              {user.referral_code && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-canvas border border-hairline text-[11px]">
                  <span className="text-ash font-medium">Current Referral Code</span>
                  <span className="font-mono font-bold text-ink">{user.referral_code}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Custom Referral Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  placeholder="e.g. PROMOTER-VIP-2026"
                  value={referralCode}
                  onChange={(e) =>
                    setReferralCode(e.target.value.replace(/\s+/g, "-").toUpperCase())
                  }
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs font-mono font-bold tracking-wider focus:outline-none focus:border-brand focus:bg-card uppercase"
                />
                <p className="text-[11px] text-ash mt-1">
                  3–50 characters. Letters, numbers, hyphens (-), and underscores (_) only.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">Contract / Partnership Reason (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Brand ambassador contract agreement"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-canvas border border-hairline rounded-lg p-2 text-xs focus:outline-none focus:border-brand focus:bg-card"
                />
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-hairline text-slate hover:bg-subtle font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Saving Changes..." : "Confirm Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
