"use client";

import React, { useState } from "react";
import { ShieldCheck, Search, CheckCircle2, Clock, Eye } from "lucide-react";
import { AdminUser, VerifyUserPayload } from "@/types/admin";
import { PaginationBar } from "@/components/admin/PaginationBar";
import { KycReviewModal } from "@/components/admin/KycReviewModal";
import { useAdminUsers, useVerifyUserKyc } from "@/hooks/useAdminApi";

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
  const [search, setSearch] = useState("");
  const [activeReviewUser, setActiveReviewUser] = useState<AdminUser | null>(null);

  // Fetch pending / unverified applicants directly from server
  const { data: usersData, isLoading, refetch } = useAdminUsers({
    verification_status: "unverified",
    page,
    limit,
    search: search.trim() || undefined,
  });

  const verifyKycMutation = useVerifyUserKyc();

  const users = usersData?.data?.users || [];
  const total = usersData?.data?.total || 0;
  const totalPages = usersData?.data?.total_pages || 1;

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
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-white border border-slate-200 rounded-xl shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">KYC Verification Queue</h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {total} Pending
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Review applicant identity documents, National Identity Numbers (NIN), and certificates.
          </p>
        </div>

        {/* Search Filter */}
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search pending applicants..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-lg pl-8 pr-3 py-2 border border-slate-200 focus:outline-none focus:border-emerald-600 transition-colors"
          />
        </div>
      </div>

      {/* Verification Queue Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="p-4">Applicant</th>
                <th className="p-4">Role</th>
                <th className="p-4">ID Type & Number</th>
                <th className="p-4">Document</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 animate-spin text-emerald-600" />
                      Loading pending verification queue...
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <div className="max-w-sm mx-auto space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                      <p className="font-bold text-slate-700">No Pending Verifications</p>
                      <p className="text-slate-500 text-[11px]">
                        All submitted identity documents have been reviewed. New applications will appear here automatically.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{user.full_name}</p>
                      <p className="text-[11px] text-slate-500">{user.email}</p>
                      <p className="text-[10px] text-slate-400">{user.phone_number}</p>
                    </td>

                    <td className="p-4">
                      <span className="capitalize px-2 py-0.5 rounded font-bold text-[11px] bg-slate-100 text-slate-700 border border-slate-200">
                        {user.role.replace("_", " ")}
                      </span>
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-slate-800 uppercase">{user.kyc?.id_type || "N/A"}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {user.kyc?.id_number
                          ? user.kyc.id_number.length > 4
                            ? user.kyc.id_number.substring(0, 3) + "****" + user.kyc.id_number.substring(user.kyc.id_number.length - 2)
                            : "****"
                          : "No number provided"}
                      </p>
                    </td>

                    <td className="p-4">
                      {user.kyc?.id_image_url ? (
                        <div
                          onClick={() => setActiveReviewUser(user)}
                          className="w-14 h-9 rounded border border-slate-200 overflow-hidden bg-slate-100 cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center relative group"
                          title="Click to inspect document"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={user.kyc.id_image_url}
                            alt="ID Thumbnail"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
                            <Eye className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">No document</span>
                      )}
                    </td>

                    <td className="p-4">
                      {user.kyc?.id_image_url || user.kyc?.id_number ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-500" />
                          Ready for Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          Awaiting Submission
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      {user.kyc?.id_image_url || user.kyc?.id_number ? (
                        <button
                          onClick={() => setActiveReviewUser(user)}
                          className="px-3 py-1.5 bg-[#0F3D26] hover:bg-[#0A2A1A] text-white rounded-lg font-bold text-xs shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 ml-auto"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Review Document
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-3 py-1.5 bg-slate-100 text-slate-400 rounded-lg font-medium text-xs border border-slate-200 cursor-not-allowed ml-auto"
                          title="Applicant has not submitted identity documents yet"
                        >
                          No Submission
                        </button>
                      )}
                    </td>
                  </tr>
                ))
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
