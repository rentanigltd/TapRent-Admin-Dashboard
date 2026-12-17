"use client";

import React, { useState } from "react";
import { ShieldCheck, Search, CheckCircle2, Clock, Eye, RefreshCw } from "lucide-react";
import {
  AdminUser,
  KycApplicationItem,
  KycVerificationStatus,
  VerifyUserPayload,
} from "@/types/admin";
import { PaginationBar } from "@/components/admin/PaginationBar";
import { KycReviewModal } from "@/components/admin/KycReviewModal";
import { useKycApplications, useVerifyUserKyc } from "@/hooks/useAdminApi";

function toReviewUser(app: KycApplicationItem): AdminUser {
  return {
    id: app.user_id,
    full_name: app.full_name,
    email: app.email,
    phone_number: app.phone_number,
    role: app.role,
    status: app.account_status,
    is_phone_verified: false,
    created_at: app.updated_at || "",
    updated_at: app.updated_at || "",
    kyc: {
      user_id: app.user_id,
      country: app.country,
      state: app.state,
      lga: app.lga,
      id_type: app.id_type,
      id_number: app.id_number,
      id_image_url: app.id_image_url,
      avatar_url: app.avatar_url,
      verification_status: app.verification_status,
      rejection_reason: app.rejection_reason,
      verified_at: app.verified_at,
      verified_by: app.verified_by,
      updated_at: app.updated_at,
    },
  };
}

interface KycVerificationQueueProps {
  onSuccessToast: (msg: string) => void;
  onErrorToast: (msg: string) => void;
}

export function KycVerificationQueue({
  onSuccessToast,
  onErrorToast,
}: KycVerificationQueueProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [statusFilter, setStatusFilter] = useState<KycVerificationStatus | "">("pending");
  const [search, setSearch] = useState("");
  const [activeReviewUser, setActiveReviewUser] = useState<AdminUser | null>(null);

  // Fetch KYC applications from dedicated /admin/kyc-applications endpoint
  const { data: kycData, isLoading, isFetching, refetch } = useKycApplications({
    status: statusFilter || undefined,
    page,
    limit,
    search: search.trim() || undefined,
  });

  const verifyKycMutation = useVerifyUserKyc();

  const applications = kycData?.data?.applications || [];
  const summary = kycData?.data?.summary;
  const pendingCount = summary?.pending ?? (statusFilter === "pending" ? kycData?.data?.total_items ?? applications.length : 0);
  const total = kycData?.data?.total_items ?? applications.length;
  const totalPages = kycData?.data?.total_pages || 1;

  const handleVerify = async (userId: string, payload: VerifyUserPayload) => {
    try {
      await verifyKycMutation.mutateAsync({ userId, payload });
      const actionText = payload.action === "approve" ? "approved" : "rejected";
      onSuccessToast(`KYC verification application ${actionText} successfully.`);
      refetch();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      onErrorToast(`Verification action failed: ${message}`);
      throw err;
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-card border border-hairline rounded-xl shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-ink">KYC Verification Queue</h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {pendingCount} Pending
            </span>
          </div>
          <p className="text-xs text-ash mt-0.5">
            Review applicant identity documents, National Identity Numbers (NIN), and certificates.
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {(
              [
                { value: "pending", label: "Pending", count: summary?.pending },
                { value: "verified", label: "Verified", count: summary?.verified },
                { value: "rejected", label: "Rejected", count: summary?.rejected },
                { value: "", label: "All" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? "bg-brand-dark text-white border-brand-dark"
                    : "bg-canvas text-slate border-hairline hover:bg-subtle"
                }`}
              >
                {tab.label}
                {"count" in tab && typeof tab.count === "number" ? ` (${tab.count})` : ""}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-2">
          <div className="relative w-72">
            <Search className="w-3.5 h-3.5 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search pending applicants..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-canvas text-charcoal text-xs rounded-lg pl-8 pr-3 py-2 border border-hairline focus:outline-none focus:border-brand focus:bg-card transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="px-3 py-2 rounded-lg border border-hairline bg-card text-xs font-semibold text-charcoal hover:bg-subtle flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            title="Refresh KYC queue"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-brand" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Verification Queue Table */}
      <div className="tr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas border-b border-hairline text-slate font-semibold uppercase tracking-wider">
                <th className="p-4">Applicant</th>
                <th className="p-4">Role</th>
                <th className="p-4">ID Type & Number</th>
                <th className="p-4">Document</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-silver">
                    <div className="flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 animate-spin text-emerald-600" />
                      Loading pending verification queue...
                    </div>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-silver">
                    <div className="max-w-sm mx-auto space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                      <p className="font-bold text-charcoal">No KYC Applications Found</p>
                      <p className="text-ash text-[11px]">
                        No identity verification records match your current filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((app) => {
                  const hasSubmission =
                    app.has_submission ?? Boolean(app.id_image_url || app.id_number || app.avatar_url);
                  const statusTone =
                    app.verification_status === "verified"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : app.verification_status === "rejected"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : hasSubmission
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-subtle text-ash border-hairline";
                  const statusLabel =
                    app.verification_status === "verified"
                      ? "Verified"
                      : app.verification_status === "rejected"
                        ? "Rejected"
                        : hasSubmission
                          ? "Ready for Review"
                          : "Awaiting Submission";

                  return (
                    <tr key={app.user_id} className="hover:bg-subtle/80 transition-colors">
                      <td className="p-4">
                        <p className="font-semibold text-ink">{app.full_name}</p>
                        <p className="text-[11px] text-ash">{app.email}</p>
                        <p className="text-[10px] text-silver">{app.phone_number}</p>
                      </td>

                      <td className="p-4">
                        <span className="capitalize px-2 py-0.5 rounded font-bold text-[11px] bg-subtle text-charcoal border border-hairline">
                          {app.role.replace("_", " ")}
                        </span>
                      </td>

                      <td className="p-4">
                        <p className="font-bold text-charcoal uppercase">{app.id_type || "N/A"}</p>
                        <p className="font-mono text-[11px] text-ash">
                          {app.id_number
                            ? app.id_number.length > 4
                              ? app.id_number.substring(0, 3) + "****" + app.id_number.substring(app.id_number.length - 2)
                              : "****"
                            : "No number provided"}
                        </p>
                      </td>

                      <td className="p-4">
                        {app.id_image_url ? (
                          <div
                            onClick={() => setActiveReviewUser(toReviewUser(app))}
                            className="w-14 h-9 rounded border border-hairline overflow-hidden bg-subtle cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center relative group"
                            title="Click to inspect document"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={app.id_image_url}
                              alt="ID Thumbnail"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-brand-deep/35 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
                              <Eye className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        ) : (
                          <span className="text-silver text-[11px] italic">No document</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold border ${statusTone}`}>
                          {app.verification_status === "pending" && hasSubmission && (
                            <Clock className="w-3 h-3 text-amber-500" />
                          )}
                          {statusLabel}
                        </span>
                        {app.verification_status === "rejected" && app.rejection_reason && (
                          <p className="text-[10px] text-red-600 mt-1 max-w-[180px] truncate" title={app.rejection_reason}>
                            {app.rejection_reason}
                          </p>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        {hasSubmission ? (
                          <button
                            onClick={() => setActiveReviewUser(toReviewUser(app))}
                            className="px-3 py-1.5 bg-brand hover:bg-brand-dark text-white rounded-lg font-bold text-xs shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 ml-auto"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {app.verification_status === "pending" ? "Review Document" : "Inspect"}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="px-3 py-1.5 bg-subtle text-silver rounded-lg font-medium text-xs border border-hairline cursor-not-allowed ml-auto"
                            title="Applicant has not submitted identity documents yet"
                          >
                            No Submission
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <PaginationBar
          currentPage={page}
          totalPages={totalPages}
          totalItems={total}
          pageSize={limit}
          onPageChange={setPage}
          onPageSizeChange={(newLimit) => {
            setLimit(newLimit);
            setPage(1);
          }}
        />
      </div>

      {/* KYC Review Modal */}
      <KycReviewModal
        user={activeReviewUser}
        isOpen={Boolean(activeReviewUser)}
        onClose={() => setActiveReviewUser(null)}
        onConfirmVerification={handleVerify}
      />
    </div>
  );
}
