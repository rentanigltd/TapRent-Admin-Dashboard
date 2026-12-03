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

interface UserDetailDrawerProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenActionModal: (user: AdminUser, type: "role" | "status" | "referral") => void;
  onOpenKycReview: (user: AdminUser) => void;
}

export function UserDetailDrawer({
  user,
  isOpen,
  onClose,
  onOpenActionModal,
  onOpenKycReview,
}: UserDetailDrawerProps) {
  const [showFullIdNumber, setShowFullIdNumber] = useState(false);

  if (!isOpen || !user) return null;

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
    tenant: "bg-emerald-100 text-emerald-800 border-emerald-200",
    agent: "bg-amber-100 text-amber-800 border-amber-200",
    service_provider: "bg-indigo-100 text-indigo-800 border-indigo-200",
  };

  const statusColors: Record<AccountStatus, string> = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    suspended: "bg-red-50 text-red-700 border-red-200",
    deactivated: "bg-slate-100 text-slate-700 border-slate-300",
    flagged: "bg-amber-50 text-amber-700 border-amber-200",
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    banned: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity cursor-pointer animate-in fade-in"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
          <div>
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D26] text-white flex items-center justify-center font-bold text-base shadow-sm">
                  {initials || "U"}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {user.full_name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close user profile"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Badges & Actions */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap">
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
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3 h-3 text-purple-600" /> Change Role
                </button>
                <button
                  onClick={() => onOpenActionModal(user, "status")}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600" /> Status
                </button>
              </div>
            </div>

            {/* Body Sections */}
            <div className="p-6 space-y-6 text-xs">
              {/* Contact & Verification Information */}
              <div>
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-3 text-slate-400">
                  Account Verification & Contact
                </h3>
                <div className="space-y-2.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone:
                    </span>
                    <span className="font-semibold text-slate-900">{user.phone_number}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 pl-5.5">Phone Verification:</span>
                    {user.is_phone_verified ? (
                      <span className="flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-500 font-medium text-[11px]">
                        <XCircle className="w-3.5 h-3.5 text-slate-400" /> Unverified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Verification:
                    </span>
                    {user.is_email_verified ? (
                      <span className="flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-500 font-medium text-[11px]">
                        <XCircle className="w-3.5 h-3.5 text-slate-400" /> Unverified
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                    <span className="flex items-center gap-2 text-slate-600">
                      <Tag className="w-3.5 h-3.5 text-slate-400" /> Referral Code:
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {user.referral_code || "None"}
                      </span>
                      <button
                        onClick={() => onOpenActionModal(user, "referral")}
                        className="text-emerald-700 hover:text-emerald-800 font-semibold text-[11px] cursor-pointer"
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
                  <h3 className="font-bold uppercase tracking-wider text-[11px] text-slate-400">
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

                <div className="space-y-2.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">KYC Status:</span>
                    <span
                      className={`font-bold capitalize text-[11px] px-2 py-0.5 rounded ${
                        user.kyc?.verification_status === "verified"
                          ? "bg-emerald-100 text-emerald-800"
                          : user.kyc?.verification_status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {user.kyc?.verification_status || "Unverified"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Document Type:</span>
                    <span className="font-semibold text-slate-900 uppercase">
                      {user.kyc?.id_type || "None"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">ID Number:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900">
                        {maskIdNumber(user.kyc?.id_number)}
                      </span>
                      {user.kyc?.id_number && (
                        <button
                          onClick={() => setShowFullIdNumber(!showFullIdNumber)}
                          className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                          title={showFullIdNumber ? "Hide number" : "Reveal number"}
                        >
                          {showFullIdNumber ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">State / LGA:</span>
                    <span className="font-semibold text-slate-900">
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
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-slate-600 block mb-1.5">Document Preview:</span>
                      <div
                        onClick={() => onOpenKycReview(user)}
                        className="h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity relative group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={user.kyc.id_image_url}
                          alt="Identity Document"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-bold text-xs transition-opacity">
                          Click to Inspect & Verify
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Audit Metadata */}
              <div>
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2 text-slate-400">
                  System Record
                </h3>
                <div className="space-y-1.5 text-slate-500 text-[11px] bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                  <div className="flex justify-between">
                    <span>User ID:</span>
                    <span className="font-mono text-slate-700">{user.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span className="text-slate-700">
                      {user.created_at ? new Date(user.created_at).toLocaleString() : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span className="text-slate-700">
                      {user.updated_at ? new Date(user.updated_at).toLocaleString() : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700 text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
