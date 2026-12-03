"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import {
  usePendingServiceProviders,
  useReviewServiceProvider,
} from "@/hooks/useAdminApi";
import type { PendingServiceProviderProfile } from "@/types/admin";

interface ServiceProviderApprovalsViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function ServiceProviderApprovalsView({
  onSuccessToast,
  onErrorToast,
}: ServiceProviderApprovalsViewProps) {
  const [page, setPage] = useState(1);
  const [rejectTarget, setRejectTarget] = useState<PendingServiceProviderProfile | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const pendingQuery = usePendingServiceProviders({ page, limit: 20 });
  const reviewMutation = useReviewServiceProvider();

  const profiles = pendingQuery.data?.data?.profiles || [];
  const totalCount = pendingQuery.data?.data?.total_count ?? profiles.length;

  const handleApprove = async (profile: PendingServiceProviderProfile) => {
    setActiveId(profile.id);
    try {
      await reviewMutation.mutateAsync({
        id: profile.id,
        payload: { action: "approve" },
      });
      onSuccessToast(`Approved ${profile.business_name} successfully.`);
    } catch (err: unknown) {
      onErrorToast(
        err instanceof Error ? err.message : "Failed to approve service provider."
      );
    } finally {
      setActiveId(null);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      onErrorToast("Please enter a rejection reason.");
      return;
    }

    setActiveId(rejectTarget.id);
    try {
      await reviewMutation.mutateAsync({
        id: rejectTarget.id,
        payload: {
          action: "reject",
          reason: rejectReason.trim(),
        },
      });
      onSuccessToast(`Rejected ${rejectTarget.business_name}.`);
      setRejectTarget(null);
      setRejectReason("");
    } catch (err: unknown) {
      onErrorToast(
        err instanceof Error ? err.message : "Failed to reject service provider."
      );
    } finally {
      setActiveId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-[#0F3D26]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pending Service Provider Approvals ({totalCount})
              </h3>
              <p className="text-xs text-slate-500">
                Review artisan business credentials, trade categories, and certifications
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void pendingQuery.refetch()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Queue</span>
          </button>
        </div>

        {pendingQuery.isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
            <span>Loading pending service providers...</span>
          </div>
        ) : pendingQuery.error ? (
          <div className="p-6 space-y-3 text-xs">
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {pendingQuery.error instanceof Error
                  ? pendingQuery.error.message
                  : "Unable to load pending service providers."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void pendingQuery.refetch()}
              className="px-4 py-2 bg-slate-900 text-white font-semibold rounded-lg cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : profiles.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900">All Caught Up</p>
            <p className="text-xs text-slate-500">
              There are currently no pending service provider applications awaiting review.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {profiles.map((sp) => {
              const busy = activeId === sp.id && reviewMutation.isPending;
              return (
                <div
                  key={sp.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{sp.business_name}</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0F3D26] border border-emerald-200 text-[11px] font-bold uppercase">
                        {sp.category.replace(/_/g, " ")}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                        {sp.approval_status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        {sp.years_of_experience} yrs experience
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {sp.service_radius_km} km service radius
                      </span>
                      {sp.user?.email && <span>{sp.user.email}</span>}
                      {sp.user?.phone_number && <span>{sp.user.phone_number}</span>}
                    </div>

                    {Array.isArray(sp.sub_categories) && sp.sub_categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {sp.sub_categories.map((sub) => (
                          <span
                            key={sub}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium"
                          >
                            {sub.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    )}

                    {Array.isArray(sp.certifications) && sp.certifications.length > 0 && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-1">
                        <Award className="w-3.5 h-3.5 text-[#1A5C3A] shrink-0" />
                        <span>Certifications: {sp.certifications.join(", ")}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setRejectTarget(sp);
                        setRejectReason("");
                      }}
                      className="px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleApprove(sp)}
                      className="px-4 py-2 rounded-lg bg-[#0F3D26] hover:bg-[#1A5C3A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>Approve Artisan</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {profiles.length > 0 && (
          <div className="px-6 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Page {page}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={profiles.length < 20}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Reject {rejectTarget.business_name}
              </h4>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Rejection Reason *
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  required
                  placeholder="e.g. Invalid vocational qualification certificate or unverified contact details."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {reviewMutation.isPending ? "Submitting..." : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

