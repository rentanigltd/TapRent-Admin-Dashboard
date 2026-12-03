"use client";

import React, { useState } from "react";
import {
  AlertCircle,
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
} from "@/hooks/useAdminApi";
import { useAuth } from "@/providers/AuthProvider";

interface ModerationHubViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function ModerationHubView({ onSuccessToast, onErrorToast }: ModerationHubViewProps) {
  const { user } = useAuth();
  const [subTab, setSubTab] = useState<"reports" | "reviews">("reports");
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
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
          <button
            type="button"
            onClick={() => setSubTab("reports")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "reports"
                ? "bg-[#0F3D26] text-white"
                : "text-slate-600 hover:text-slate-900"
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
                ? "bg-[#0F3D26] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Flagged Reviews</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            void reportsQuery.refetch();
            void reviewsQuery.refetch();
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {subTab === "reports" ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-3 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setReportsPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-700"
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
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-700"
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {reportsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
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
              <p className="text-sm font-bold text-slate-900">No Reports Found</p>
              <p className="text-xs text-slate-500">
                The moderation queue is clear for the selected filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {rep.title || rep.reason_category.replace(/_/g, " ")}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                        {rep.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                        {rep.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{rep.description}</p>
                    <p className="text-[11px] text-slate-400">
                      Target: {rep.target_type} ({rep.target_id}) ·{" "}
                      {new Date(rep.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedReportId(rep.id)}
                    className="px-3.5 py-2 rounded-lg bg-[#0F3D26] hover:bg-[#1A5C3A] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Investigate</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {reviewsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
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
              <p className="text-sm font-bold text-slate-900">No Flagged Reviews</p>
              <p className="text-xs text-slate-500">No user reviews are currently flagged.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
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
                      <span className="font-bold text-sm text-slate-900">
                        {rev.headline || rev.reviewer_name || "Flagged Review"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{rev.review}</p>
                    {rev.flag_reason && (
                      <p className="text-[11px] text-red-700 font-medium">
                        Flag reason: {rev.flag_reason}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Target: {rev.target_type} ({rev.target_id}) ·{" "}
                      {new Date(rev.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={deleteReviewMutation.isPending}
                    onClick={() => void handleDeleteReview(rev.id)}
                    className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Review</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {flaggedReviews.length > 0 && (
            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Page {reviewsPage}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={reviewsPage <= 1}
                  onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={flaggedReviews.length < 20}
                  onClick={() => setReviewsPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Report 360 Investigation</h4>
              <button
                type="button"
                onClick={() => setSelectedReportId("")}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
                  <span>Loading report details...</span>
                </div>
              ) : detail?.report ? (
                <>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-sm text-slate-900">
                        {detail.report.title || detail.report.reason_category}
                      </p>
                      <button
                        type="button"
                        disabled={assignMutation.isPending}
                        onClick={() => void handleAssignToMe()}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#1A5C3A]" />
                        <span>Assign to Me</span>
                      </button>
                    </div>
                    <p className="text-slate-700">{detail.report.description}</p>
                    <p className="text-[11px] text-slate-500">
                      Status: <strong className="uppercase">{detail.report.status}</strong> ·
                      Priority: <strong className="uppercase">{detail.report.priority}</strong>
                    </p>
                  </div>

                  {/* Investigation Notes */}
                  <div className="space-y-2">
                    <h5 className="font-bold text-slate-800">
                      Investigation Notes ({detail.notes?.length || 0})
                    </h5>
                    {(detail.notes || []).length > 0 && (
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                        {detail.notes!.map((n) => (
                          <div key={n.id} className="p-3">
                            <p className="text-slate-800">{n.note}</p>
                            <p className="text-[10px] text-slate-400 mt-1">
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
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
                      />
                      <button
                        type="submit"
                        disabled={addNoteMutation.isPending || !noteText.trim()}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>Add Note</span>
                      </button>
                    </form>
                  </div>

                  {/* Resolve Report Form */}
                  <form
                    onSubmit={handleResolveReport}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                  >
                    <h5 className="font-bold text-slate-900">Resolve / Dismiss Report</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={resolutionStatus}
                        onChange={(e) =>
                          setResolutionStatus(e.target.value as "resolved" | "dismissed")
                        }
                        className="bg-white border border-slate-200 rounded-lg px-3 py-2 font-medium"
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
                        className="bg-white border border-slate-200 rounded-lg px-3 py-2"
                      />
                    </div>
                    <textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      rows={2}
                      placeholder="Optional closing notes..."
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={resolveMutation.isPending}
                        className="px-4 py-2 rounded-lg bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold cursor-pointer disabled:opacity-50"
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
