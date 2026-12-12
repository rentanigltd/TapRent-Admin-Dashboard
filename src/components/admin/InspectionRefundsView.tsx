"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  AlertCircle,
  X,
  Wallet,
  Building2,
  User,
} from "lucide-react";
import { useInspectionRefunds, useReviewInspectionRefund } from "@/hooks/useAdminApi";
import { InspectionRefundItem, InspectionRefundStatus } from "@/types/admin";

interface InspectionRefundsViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

function formatCurrency(amount?: number, currency = "NGN") {
  const num = Number(amount ?? 0);
  const symbol = currency === "NGN" ? "₦" : `${currency} `;
  return `${symbol}${num.toLocaleString("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function InspectionRefundsView({
  onSuccessToast,
  onErrorToast,
}: InspectionRefundsViewProps) {
  const [statusFilter, setStatusFilter] = useState<InspectionRefundStatus | "">("pending");
  const [page, setPage] = useState(1);
  const [selectedRefund, setSelectedRefund] = useState<InspectionRefundItem | null>(null);
  const [decision, setDecision] = useState<"approve" | "reject">("approve");
  const [reviewNote, setReviewNote] = useState("");

  const { data, isLoading, refetch, isFetching } = useInspectionRefunds({
    status: statusFilter,
    page,
    limit: 20,
  });

  const reviewMutation = useReviewInspectionRefund();

  const refunds = data?.data?.refunds || [];
  const totalItems = data?.data?.total_items ?? refunds.length;
  const totalPages = data?.data?.total_pages ?? 1;

  const openReviewModal = (item: InspectionRefundItem, initialAction: "approve" | "reject") => {
    setSelectedRefund(item);
    setDecision(initialAction);
    setReviewNote("");
  };

  const handleConfirmReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRefund) return;
    if (decision === "reject" && !reviewNote.trim()) {
      onErrorToast("Please provide a review note explaining why this refund was rejected.");
      return;
    }

    try {
      const targetId = selectedRefund.booking_id || selectedRefund.id;
      const res = await reviewMutation.mutateAsync({
        inspectionId: targetId,
        payload: {
          action: decision,
          note: reviewNote.trim() || undefined,
        },
      });
      onSuccessToast(
        res.message ||
          (decision === "approve"
            ? "Refund approved — inspection fee credited to tenant wallet."
            : "Refund request rejected.")
      );
      setSelectedRefund(null);
      setReviewNote("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to process refund decision.";
      onErrorToast(msg);
    }
  };

  return (
    <div className="space-y-5">
      {/* Policy Info Banner */}
      <div className="tr-card p-4 bg-brand-pale/40 border-brand/20 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand/15 text-brand-dark flex items-center justify-center shrink-0">
          <Wallet className="w-4 h-4" />
        </div>
        <div className="text-xs text-charcoal leading-relaxed">
          <p className="font-semibold text-ink">Inspection Refund Policy (Wallet-Only)</p>
          <p className="text-slate mt-0.5">
            Inspection fees are refundable only after admin confirmation that the inspection did not
            take place. Approving a request automatically credits the tenant&apos;s TapRent wallet.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="tr-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: "pending", label: "Pending Review" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "", label: "All Requests" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? "bg-brand text-white shadow-xs"
                  : "bg-canvas text-charcoal hover:bg-subtle border border-hairline"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate font-medium">{totalItems} total</span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-hairline bg-card hover:bg-subtle text-xs font-semibold text-charcoal transition-colors cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Refunds Table */}
      <div className="tr-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-slate text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-brand" />
            Loading inspection refund requests...
          </div>
        ) : refunds.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-ash mx-auto" />
            <p className="text-sm font-semibold text-ink">No refund requests found</p>
            <p className="text-xs text-slate">
              There are currently no inspection refund requests matching this filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-hairline bg-canvas text-[11px] font-semibold uppercase tracking-wider text-slate">
                  <th className="py-3.5 px-4">Tenant</th>
                  <th className="py-3.5 px-4">Property</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Requested</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {refunds.map((item) => {
                  const statusLower = String(item.status || "pending").toLowerCase();
                  const badgeClass =
                    STATUS_BADGE[statusLower] || "bg-subtle text-charcoal border-hairline";
                  return (
                    <tr key={item.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-ash shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink truncate">
                              {item.tenant_name || "Tenant"}
                            </p>
                            <p className="text-[11px] text-ash truncate">
                              {item.tenant_email || item.tenant_id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2 max-w-[220px]">
                          <Building2 className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink truncate">
                              {item.property_title || "Property"}
                            </p>
                            <p className="text-[11px] font-mono text-ash truncate">
                              {item.listing_id || item.property_id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-ink whitespace-nowrap">
                        {formatCurrency(item.amount, item.currency)}
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <p className="text-charcoal line-clamp-2">{item.reason}</p>
                        {item.review_note && (
                          <p className="text-[11px] text-slate mt-1 italic line-clamp-1">
                            Note: {item.review_note}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${badgeClass}`}
                        >
                          {statusLower}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate whitespace-nowrap">
                        {formatDateTime(item.created_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {statusLower === "pending" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openReviewModal(item, "approve")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openReviewModal(item, "reject")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-[11px] transition-colors cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-ash">
                            Reviewed {formatDateTime(item.reviewed_at)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-hairline flex items-center justify-between text-xs text-slate">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-hairline bg-card hover:bg-subtle disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-hairline bg-card hover:bg-subtle disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Review Decision Modal */}
      {selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md border border-hairline overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
              <div>
                <h3 className="text-sm font-bold text-ink">
                  {decision === "approve" ? "Approve Inspection Refund" : "Reject Inspection Refund"}
                </h3>
                <p className="text-xs text-slate mt-0.5">
                  Booking: {selectedRefund.booking_id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRefund(null)}
                className="p-1.5 rounded-lg hover:bg-subtle text-slate cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReview} className="p-5 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-canvas border border-hairline space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate">Tenant:</span>
                  <span className="font-semibold text-ink">
                    {selectedRefund.tenant_name || selectedRefund.tenant_email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate">Property:</span>
                  <span className="font-semibold text-ink truncate max-w-[200px]">
                    {selectedRefund.property_title || selectedRefund.listing_id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate">Refund Amount:</span>
                  <span className="font-bold text-brand-dark">
                    {formatCurrency(selectedRefund.amount, selectedRefund.currency)}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-hairline">
                  <span className="text-slate block mb-0.5">Tenant Reason:</span>
                  <p className="text-charcoal">{selectedRefund.reason}</p>
                </div>
              </div>

              {/* Decision Toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDecision("approve")}
                  className={`py-2.5 rounded-xl font-semibold border transition-colors cursor-pointer ${
                    decision === "approve"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                      : "bg-card border-hairline text-slate hover:bg-subtle"
                  }`}
                >
                  Approve (Credit Wallet)
                </button>
                <button
                  type="button"
                  onClick={() => setDecision("reject")}
                  className={`py-2.5 rounded-xl font-semibold border transition-colors cursor-pointer ${
                    decision === "reject"
                      ? "bg-red-50 border-red-400 text-red-700"
                      : "bg-card border-hairline text-slate hover:bg-subtle"
                  }`}
                >
                  Reject Request
                </button>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1.5">
                  Admin Review Note {decision === "reject" ? "(Required)" : "(Optional)"}
                </label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder={
                    decision === "approve"
                      ? "e.g., Confirmed with host that inspection did not hold. Refunding to wallet."
                      : "e.g., Host provided verified check-in proof that inspection took place."
                  }
                  className="tr-input w-full p-3 text-xs resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setSelectedRefund(null)}
                  disabled={reviewMutation.isPending}
                  className="px-4 py-2 rounded-xl border border-hairline bg-card hover:bg-subtle font-semibold text-charcoal cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewMutation.isPending}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white cursor-pointer disabled:opacity-60 ${
                    decision === "approve"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {reviewMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {decision === "approve" ? "Confirm Refund to Wallet" : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

