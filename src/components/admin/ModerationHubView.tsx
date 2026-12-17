"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  Flag,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  ShieldAlert,
  Star,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import {
  useAddReportNote,
  useAdminReportDetails,
  useAdminReports,
  useAssignReport,
  useDeleteReview,
  useFlaggedReviews,
  useResolveReport,
  useUnflagReview,
} from "@/hooks/useAdminApi";
import { useAuth } from "@/providers/AuthProvider";
import { PropertyModerationView } from "@/components/admin/PropertyModerationView";

interface ModerationHubViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function ModerationHubView({ onSuccessToast, onErrorToast }: ModerationHubViewProps) {
  const { user } = useAuth();
  const [subTab, setSubTab] = useState<"reports" | "reviews" | "properties">("reports");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [reportsPage, setReportsPage] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);

  const [selectedReportId, setSelectedReportId] = useState("");
  const [noteText, setNoteText] = useState("");
  const [resolutionStatus, setResolutionStatus] = useState<"resolved" | "dismissed">("resolved");
  const [actionTaken, setActionTaken] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const reportsQuery = useAdminReports({
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    page: reportsPage,
    limit: 20,
  });
  const detailQuery = useAdminReportDetails(selectedReportId);
  const addNoteMutation = useAddReportNote();
  const assignMutation = useAssignReport();
  const resolveMutation = useResolveReport();

  const reviewsQuery = useFlaggedReviews({ page: reviewsPage, limit: 20 });
  const unflagReviewMutation = useUnflagReview();
  const deleteReviewMutation = useDeleteReview();

  const reports = reportsQuery.data?.data?.reports || [];
  const flaggedReviews = reviewsQuery.data?.data?.reviews || [];

  const handleAssignToMe = async () => {
    if (!selectedReportId || !user?.id) return;
    try {
      await assignMutation.mutateAsync({
        reportId: selectedReportId,
        payload: { admin_id: user.id },
      });
      onSuccessToast("Report assigned to your account.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to assign report.");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportId || !noteText.trim()) return;
    try {
      await addNoteMutation.mutateAsync({
        reportId: selectedReportId,
        payload: { note: noteText.trim() },
      });
      setNoteText("");
      onSuccessToast("Investigation note added.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to add note.");
    }
  };

  const handleResolveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportId || !actionTaken.trim()) {
      onErrorToast("Please describe the action taken before resolving.");
      return;
    }
    try {
      await resolveMutation.mutateAsync({
        reportId: selectedReportId,
        payload: {
          status: resolutionStatus,
          action_taken: actionTaken.trim(),
          resolution_notes: resolutionNotes.trim() || undefined,
        },
      });
      onSuccessToast(`Report marked as ${resolutionStatus}.`);
      setSelectedReportId("");
      setActionTaken("");
      setResolutionNotes("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to resolve report.");
    }
  };

  const handleUnflagReview = async (reviewId: string) => {
    try {
      await unflagReviewMutation.mutateAsync(reviewId);
      onSuccessToast("Review flag cleared.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to unflag review.");
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReviewMutation.mutateAsync(reviewId);
      onSuccessToast("Flagged review deleted.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to delete review.");
    }
  };

  const detail = detailQuery.data?.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-card border border-hairline p-1">
          <button
            type="button"
            onClick={() => setSubTab("reports")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "reports"
                ? "bg-brand-dark text-white"
                : "text-slate hover:text-ink"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Moderation Reports</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("reviews")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "reviews"
                ? "bg-brand-dark text-white"
                : "text-slate hover:text-ink"
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Flagged Reviews</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("properties")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "properties"
                ? "bg-brand-dark text-white"
                : "text-slate hover:text-ink"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Property Listings</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            void reportsQuery.refetch();
            void reviewsQuery.refetch();
          }}
          className="px-3 py-1.5 rounded-lg border border-hairline bg-card text-xs font-semibold text-charcoal hover:bg-subtle flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {subTab === "properties" ? (
        <PropertyModerationView
          onSuccessToast={onSuccessToast}
          onErrorToast={onErrorToast}
        />
      ) : subTab === "reports" ? (
        <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
          <div className="p-4 border-b border-hairline flex flex-wrap items-center gap-3 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setReportsPage(1);
              }}
              className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setReportsPage(1);
              }}
              className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {reportsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
              <Loader2 className="w-4 h-4 animate-spin text-brand" />
              <span>Loading moderation reports...</span>
            </div>
          ) : reportsQuery.error ? (
            <div className="p-6 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {reportsQuery.error instanceof Error
                  ? reportsQuery.error.message
                  : "Unable to load moderation reports."}
              </span>
            </div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-ink">No Reports Found</p>
              <p className="text-xs text-ash">
                The moderation queue is clear for the selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-canvas border-b border-hairline text-slate font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-5 py-3.5">Report &amp; Description</th>
                    <th className="px-4 py-3.5">Target</th>
                    <th className="px-4 py-3.5">Priority</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {reports.map((rep) => {
                    const priorityTone =
                      rep.priority === "critical" || rep.priority === "high"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : rep.priority === "medium"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-subtle text-charcoal border-hairline";
                    const statusTone =
                      rep.status === "resolved"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : rep.status === "dismissed"
                          ? "bg-subtle text-ash border-hairline"
                          : "bg-blue-50 text-blue-700 border-blue-200";
                    return (
                      <tr key={rep.id} className="hover:bg-subtle/70 transition-colors">
                        <td className="px-5 py-4 max-w-md">
                          <p className="font-bold text-ink">
                            {rep.title || rep.reason_category.replace(/_/g, " ")}
                          </p>
                          <p className="text-slate line-clamp-2 mt-0.5">{rep.description}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-block capitalize font-semibold text-charcoal">
                            {rep.target_type}
                          </span>
                          <p className="font-mono text-[10px] text-ash truncate max-w-[140px]" title={rep.target_id}>
                            {rep.target_id}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${priorityTone}`}>
                            {rep.priority}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusTone}`}>
                            {rep.status.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-ash whitespace-nowrap">
                          {new Date(rep.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedReportId(rep.id)}
                            className="px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Investigate</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
          {reviewsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
              <Loader2 className="w-4 h-4 animate-spin text-brand" />
              <span>Loading flagged reviews...</span>
            </div>
          ) : reviewsQuery.error ? (
            <div className="p-6 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {reviewsQuery.error instanceof Error
                  ? reviewsQuery.error.message
                  : "Unable to load flagged reviews."}
              </span>
            </div>
          ) : flaggedReviews.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-ink">No Flagged Reviews</p>
              <p className="text-xs text-ash">No user reviews are currently flagged.</p>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {flaggedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {rev.rating}/5
                      </span>
                      <span className="font-bold text-sm text-ink">
                        {rev.headline || rev.reviewer_name || "Flagged Review"}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal">{rev.review}</p>
                    {rev.flag_reason && (
                      <p className="text-[11px] text-red-700 font-medium">
                        Flag reason: {rev.flag_reason}
                      </p>
                    )}
                    <p className="text-[11px] text-silver">
                      Target: {rev.target_type} ({rev.target_id}) ·{" "}
                      {new Date(rev.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={unflagReviewMutation.isPending || deleteReviewMutation.isPending}
                      onClick={() => void handleUnflagReview(rev.id)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Unflag</span>
                    </button>
                    <button
                      type="button"
                      disabled={deleteReviewMutation.isPending || unflagReviewMutation.isPending}
                      onClick={() => void handleDeleteReview(rev.id)}
                      className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Review</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {flaggedReviews.length > 0 && (
            <div className="px-6 py-3 border-t border-hairline flex items-center justify-between text-xs text-ash">
              <span>Page {reviewsPage}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={reviewsPage <= 1}
                  onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={flaggedReviews.length < 20}
                  onClick={() => setReviewsPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Report 360 Investigation Modal */}
      {selectedReportId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-hairline overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">Report 360 Investigation</h4>
              <button
                type="button"
                onClick={() => setSelectedReportId("")}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading report details...</span>
                </div>
              ) : detail?.report ? (
                <>
                  <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-sm text-ink">
                        {detail.report.title || detail.report.reason_category}
                      </p>
                      <button
                        type="button"
                        disabled={assignMutation.isPending}
                        onClick={() => void handleAssignToMe()}
                        className="px-3 py-1.5 rounded-lg border border-hairline bg-card hover:bg-subtle font-semibold text-charcoal inline-flex items-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-brand" />
                        <span>Assign to Me</span>
                      </button>
                    </div>
                    <p className="text-charcoal">{detail.report.description}</p>
                    <p className="text-[11px] text-ash">
                      Status: <strong className="uppercase">{detail.report.status}</strong> ·
                      Priority: <strong className="uppercase">{detail.report.priority}</strong>
                    </p>
                  </div>

                  {/* Investigation Notes */}
                  <div className="space-y-2">
                    <h5 className="font-bold text-charcoal">
                      Investigation Notes ({detail.notes?.length || 0})
                    </h5>
                    {(detail.notes || []).length > 0 && (
                      <div className="divide-y divide-hairline border border-hairline rounded-xl">
                        {detail.notes!.map((n) => (
                          <div key={n.id} className="p-3">
                            <p className="text-charcoal">{n.note}</p>
                            <p className="text-[10px] text-silver mt-1">
                              {n.admin_name || n.admin_id} ·{" "}
                              {new Date(n.created_at).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Add an internal investigation note..."
                        className="flex-1 bg-canvas border border-hairline rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
                      />
                      <button
                        type="submit"
                        disabled={addNoteMutation.isPending || !noteText.trim()}
                        className="px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>Add Note</span>
                      </button>
                    </form>
                  </div>

                  {/* Resolve Report Form */}
                  <form
                    onSubmit={handleResolveReport}
                    className="p-4 rounded-xl border border-hairline bg-canvas space-y-3"
                  >
                    <h5 className="font-bold text-ink">Resolve / Dismiss Report</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={resolutionStatus}
                        onChange={(e) =>
                          setResolutionStatus(e.target.value as "resolved" | "dismissed")
                        }
                        className="bg-card border border-hairline rounded-lg px-3 py-2 font-medium"
                      >
                        <option value="resolved">Resolved</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                      <input
                        type="text"
                        value={actionTaken}
                        onChange={(e) => setActionTaken(e.target.value)}
                        placeholder="Action taken (e.g. Listing removed)"
                        required
                        className="bg-card border border-hairline rounded-lg px-3 py-2"
                      />
                    </div>
                    <textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      rows={2}
                      placeholder="Optional closing notes..."
                      className="w-full bg-card border border-hairline rounded-lg p-2.5 resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={resolveMutation.isPending}
                        className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold cursor-pointer disabled:opacity-50"
                      >
                        {resolveMutation.isPending ? "Saving..." : "Submit Resolution"}
                      </button>
                    </div>
                  </form>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
