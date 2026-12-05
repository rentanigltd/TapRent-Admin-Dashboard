"use client";

import React, { useState } from "react";
import {
  X,
  Mail,
  Phone,
  Tag,
  CheckCircle2,
  XCircle,
  KeyRound,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";
import { AdminUser, AccountRole, AccountStatus } from "@/types/admin";
import { useAdminUser } from "@/hooks/useAdminApi";

interface UserDetailDrawerProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenActionModal: (user: AdminUser, type: "role" | "status" | "referral") => void;
  onOpenKycReview: (user: AdminUser) => void;
}

export function UserDetailDrawer({
  user: initialUser,
  isOpen,
  onClose,
  onOpenActionModal,
  onOpenKycReview,
}: UserDetailDrawerProps) {
  const [showFullIdNumber, setShowFullIdNumber] = useState(false);
  const { data: detailRes } = useAdminUser(isOpen && initialUser ? initialUser.id : "");

  if (!isOpen || !initialUser) return null;

  const user: AdminUser = detailRes?.data
    ? {
        ...initialUser,
        ...detailRes.data,
        kyc: detailRes.data.kyc ?? initialUser.kyc,
      }
    : initialUser;

  const initials = user.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const maskIdNumber = (idNum?: string) => {
    if (!idNum) return "Not provided";
    if (showFullIdNumber) return idNum;
    if (idNum.length <= 4) return "****";
    return idNum.substring(0, 3) + "****" + idNum.substring(idNum.length - 2);
  };

  const roleColors: Record<AccountRole, string> = {
    admin: "bg-purple-100 text-purple-800 border-purple-200",
    accountant: "bg-teal-100 text-teal-800 border-teal-200",
    legal_practitioner: "bg-rose-100 text-rose-800 border-rose-200",
    landlord: "bg-blue-100 text-blue-800 border-blue-200",
    tenant: "bg-emerald-100 text-brand-dark border-brand/25",
    agent: "bg-amber-100 text-amber-800 border-amber-200",
    service_provider: "bg-indigo-100 text-indigo-800 border-indigo-200",
  };

  const statusColors: Record<AccountStatus, string> = {
    active: "bg-brand-pale text-brand border-brand/25",
    suspended: "bg-red-50 text-red-700 border-red-200",
    deactivated: "bg-subtle text-charcoal border-input-border",
    flagged: "bg-amber-50 text-amber-700 border-amber-200",
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    banned: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-deep/45 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside className="w-screen max-w-md bg-card border-l border-hairline shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
          <div>
            {/* Header */}
            <div className="p-6 border-b border-hairline flex items-start justify-between bg-canvas/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-dark text-white flex items-center justify-center font-bold text-base shadow-sm">
                  {initials || "U"}
                </div>
                <div>
                  <h2 className="text-base font-bold text-ink leading-tight">
                    {user.full_name}
                  </h2>
                  <p className="text-xs text-ash mt-0.5">{user.email}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-silver hover:text-charcoal p-1.5 rounded-lg hover:bg-subtle transition-colors cursor-pointer"
                aria-label="Close user profile"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Badges & Actions */}
            <div className="p-6 border-b border-hairline flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border capitalize ${roleColors[user.role]}`}
                >
                  {user.role.replace("_", " ")}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border capitalize ${statusColors[user.status]}`}
                >
                  {user.status}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onOpenActionModal(user, "role")}
                  className="px-2.5 py-1 rounded-lg border border-hairline text-charcoal hover:bg-subtle text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3 h-3 text-purple-600" /> Change Role
                </button>
                <button
                  onClick={() => onOpenActionModal(user, "status")}
                  className="px-2.5 py-1 rounded-lg border border-hairline text-charcoal hover:bg-subtle text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600" /> Status
                </button>
              </div>
            </div>

            {/* Body Sections */}
            <div className="p-6 space-y-6 text-xs">
              {/* Contact & Verification Information */}
              <div>
                <h3 className="font-bold text-ink uppercase tracking-wider text-[11px] mb-3 text-silver">
                  Account Verification & Contact
                </h3>
                <div className="space-y-2.5 bg-canvas/80 p-3.5 rounded-xl border border-hairline">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate">
                      <Phone className="w-3.5 h-3.5 text-silver" /> Phone:
                    </span>
                    <span className="font-semibold text-ink">{user.phone_number}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate pl-5.5">Phone Verification:</span>
                    {user.is_phone_verified ? (
                      <span className="flex items-center gap-1 text-brand font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-ash font-medium text-[11px]">
                        <XCircle className="w-3.5 h-3.5 text-silver" /> Unverified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate">
                      <Mail className="w-3.5 h-3.5 text-silver" /> Email Verification:
                    </span>
                    {user.is_email_verified ? (
                      <span className="flex items-center gap-1 text-brand font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-ash font-medium text-[11px]">
                        <XCircle className="w-3.5 h-3.5 text-silver" /> Unverified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-hairline/60">
                    <span className="flex items-center gap-2 text-slate">
                      <Tag className="w-3.5 h-3.5 text-silver" /> Referral Code:
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-ink bg-card px-2 py-0.5 rounded border border-hairline">
                        {user.referral_code || "None"}
                      </span>
                      <button
                        onClick={() => onOpenActionModal(user, "referral")}
                        className="text-brand hover:text-brand-dark font-semibold text-[11px] cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* KYC Information Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold uppercase tracking-wider text-[11px] text-silver">
                    KYC & Identity Verification
                  </h3>
                  {user.kyc?.verification_status !== "verified" && (
                    <button
                      onClick={() => onOpenKycReview(user)}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Review KYC Document
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 bg-canvas/80 p-3.5 rounded-xl border border-hairline">
                  <div className="flex items-center justify-between">
                    <span className="text-slate">KYC Status:</span>
                    <span
                      className={`font-bold capitalize text-[11px] px-2 py-0.5 rounded ${
                        user.kyc?.verification_status === "verified"
                          ? "bg-emerald-100 text-brand-dark"
                          : user.kyc?.verification_status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {user.kyc?.verification_status || "Unverified"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate">Document Type:</span>
                    <span className="font-semibold text-ink uppercase">
                      {user.kyc?.id_type || "None"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate">ID Number:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-ink">
                        {maskIdNumber(user.kyc?.id_number)}
                      </span>
                      {user.kyc?.id_number && (
                        <button
                          onClick={() => setShowFullIdNumber(!showFullIdNumber)}
                          className="text-silver hover:text-charcoal p-0.5 cursor-pointer"
                          title={showFullIdNumber ? "Hide number" : "Reveal number"}
                        >
                          {showFullIdNumber ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate">State / LGA:</span>
                    <span className="font-semibold text-ink">
                      {user.kyc?.state || "N/A"} {user.kyc?.lga ? `(${user.kyc.lga})` : ""}
                    </span>
                  </div>

                  {user.kyc?.rejection_reason && (
                    <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-800">
                      <p className="font-bold text-[10px] uppercase">Rejection Reason:</p>
                      <p className="text-[11px] mt-0.5">{user.kyc.rejection_reason}</p>
                    </div>
                  )}

                  {user.kyc?.id_image_url && (
                    <div className="pt-2 border-t border-hairline">
                      <span className="text-slate block mb-1.5">Document Preview:</span>
                      <div
                        onClick={() => onOpenKycReview(user)}
                        className="h-28 rounded-lg overflow-hidden border border-hairline bg-subtle flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity relative group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={user.kyc.id_image_url}
                          alt="Identity Document"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-brand-deep/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-semibold text-xs transition-opacity">
                          Click to Inspect & Verify
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Audit Metadata */}
              <div>
                <h3 className="font-bold text-ink uppercase tracking-wider text-[11px] mb-2 text-silver">
                  System Record
                </h3>
                <div className="space-y-1.5 text-ash text-[11px] bg-canvas/50 p-3 rounded-lg border border-hairline">
                  <div className="flex justify-between">
                    <span>User ID:</span>
                    <span className="font-mono text-charcoal">{user.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span className="text-charcoal">
                      {user.created_at ? new Date(user.created_at).toLocaleString() : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span className="text-charcoal">
                      {user.updated_at ? new Date(user.updated_at).toLocaleString() : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-hairline bg-canvas flex items-center justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-hairline bg-card hover:bg-subtle font-semibold text-charcoal text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
