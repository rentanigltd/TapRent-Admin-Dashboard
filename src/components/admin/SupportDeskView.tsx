"use client";

import React, { useState } from "react";
import {
  Headphones,
  Search,
  RotateCcw,
  Loader2,
  Send,
  UserCheck,
  Lock,
  MessageSquare,
  X,
  AlertCircle,
  Circle,
} from "lucide-react";
import {
  useAssignSupportTicket,
  useClaimSupportTicket,
  useReplySupportTicket,
  useSupportTicketDetail,
  useSupportTickets,
  useUpdateSupportAvailability,
  useUpdateSupportTicketStatus,
} from "@/hooks/useAdminApi";
import { useAuth } from "@/providers/AuthProvider";
import {
  SupportAvailabilityStatus,
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/types/admin";

interface SupportDeskViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  open: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200",
  waiting_on_user: "bg-purple-50 text-purple-700 border-purple-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  closed: "bg-slate-100 text-slate-600 border-slate-200",
};

const PRIORITY_BADGE: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-brand-pale text-brand-dark",
  high: "bg-amber-100 text-amber-800",
  urgent: "bg-red-100 text-red-700",
};

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SupportDeskView({ onSuccessToast, onErrorToast }: SupportDeskViewProps) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "admin";

  const [availability, setAvailability] = useState<SupportAvailabilityStatus>("available");
  const [poolFilter, setPoolFilter] = useState<"unassigned" | "mine" | "all" | "">("");
  const [statusFilter, setStatusFilter] = useState<SupportTicketStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<SupportTicketPriority | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [replyText, setReplyText] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [assigneeInput, setAssigneeInput] = useState("");

  const { data, isLoading, isFetching, refetch } = useSupportTickets({
    page,
    limit: 20,
    pool: poolFilter,
    status: statusFilter,
    priority: priorityFilter,
    search: searchQuery.trim() || undefined,
  });

  const {
    data: detailData,
    isLoading: isLoadingDetail,
    refetch: refetchDetail,
  } = useSupportTicketDetail(selectedTicketId);

  const availabilityMutation = useUpdateSupportAvailability();
  const claimMutation = useClaimSupportTicket();
  const assignMutation = useAssignSupportTicket();
  const replyMutation = useReplySupportTicket();
  const statusMutation = useUpdateSupportTicketStatus();

  const tickets = data?.data?.tickets || [];
  const totalRecords = data?.data?.total_records ?? tickets.length;
  const totalPages = data?.data?.total_pages ?? 1;

  const activeTicket = detailData?.data?.ticket;
  const activeMessages = detailData?.data?.messages || [];

  const handleAvailabilityChange = async (next: SupportAvailabilityStatus) => {
    setAvailability(next);
    try {
      await availabilityMutation.mutateAsync(next);
      onSuccessToast(`Support availability set to ${next.toUpperCase()}.`);
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update availability.");
    }
  };

  const handleClaim = async (ticketId: string) => {
    try {
      await claimMutation.mutateAsync(ticketId);
      onSuccessToast("Ticket claimed and assigned to you.");
    } catch (err: unknown) {
      onErrorToast(
        err instanceof Error
          ? err.message
          : "Could not claim ticket (it may already be assigned)."
      );
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !assigneeInput.trim()) return;
    try {
      await assignMutation.mutateAsync({
        ticketId: selectedTicketId,
        payload: { assignee_id: assigneeInput.trim() },
      });
      onSuccessToast("Ticket assigned successfully.");
      setAssigneeInput("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to assign ticket.");
    }
  };

  const handleStatusChange = async (nextStatus: SupportTicketStatus) => {
    if (!selectedTicketId) return;
    try {
      await statusMutation.mutateAsync({
        ticketId: selectedTicketId,
        payload: { status: nextStatus },
      });
      onSuccessToast(`Ticket status updated to ${nextStatus.replace(/_/g, " ")}.`);
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update ticket status.");
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyText.trim()) return;
    try {
      await replyMutation.mutateAsync({
        ticketId: selectedTicketId,
        payload: {
          message: replyText.trim(),
          is_internal_note: isInternalNote,
        },
      });
      setReplyText("");
      setIsInternalNote(false);
      onSuccessToast(isInternalNote ? "Internal note added." : "Reply sent to user.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to send message.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Staff Availability & Quick Pool Header */}
      <div className="tr-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand/15 text-brand-dark flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-ink">Customer Support Queue</p>
            <p className="text-xs text-slate">
              Claim tickets from the shared pool, reply to users, or leave internal handoff notes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate">
            My Status:
          </span>
          {(["available", "busy", "offline"] as const).map((status) => {
            const active = availability === status;
            const dotColor =
              status === "available"
                ? "text-emerald-500 fill-emerald-500"
                : status === "busy"
                ? "text-amber-500 fill-amber-500"
                : "text-slate-400 fill-slate-400";
            return (
              <button
                key={status}
                type="button"
                disabled={availabilityMutation.isPending}
                onClick={() => handleAvailabilityChange(status)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                  active
                    ? "bg-brand text-white border-brand"
                    : "bg-card text-charcoal border-hairline hover:bg-subtle"
                }`}
              >
                <Circle className={`w-2.5 h-2.5 ${active ? "text-white fill-white" : dotColor}`} />
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="tr-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search subject, ticket #, or user..."
              className="tr-input h-9 w-full pl-9 pr-3 text-xs"
            />
          </div>

          <select
            value={poolFilter}
            onChange={(e) => {
              setPoolFilter(e.target.value as "unassigned" | "mine" | "all" | "");
              setPage(1);
            }}
            aria-label="Filter by pool"
            className="tr-input h-9 px-3 text-xs font-medium cursor-pointer"
          >
            <option value="">All Pools</option>
            <option value="unassigned">Unassigned Pool</option>
            <option value="mine">Assigned to Me</option>
            <option value="all">All Tickets</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as SupportTicketStatus | "");
              setPage(1);
            }}
            aria-label="Filter by status"
            className="tr-input h-9 px-3 text-xs font-medium cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="waiting_on_user">Waiting on User</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as SupportTicketPriority | "");
              setPage(1);
            }}
            aria-label="Filter by priority"
            className="tr-input h-9 px-3 text-xs font-medium cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate font-medium">{totalRecords} tickets</span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-hairline bg-card hover:bg-subtle text-xs font-semibold text-charcoal cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="tr-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-xs text-slate">
            <Loader2 className="w-6 h-6 animate-spin text-brand" />
            Loading support tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-ash mx-auto" />
            <p className="text-sm font-semibold text-ink">No support tickets found</p>
            <p className="text-xs text-slate">
              Try adjusting your pool, status, or search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-hairline bg-canvas text-[11px] font-semibold uppercase tracking-wider text-slate">
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Category / Priority</th>
                  <th className="py-3.5 px-4">Assignee</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {tickets.map((t) => {
                  const statusLower = String(t.status || "open").toLowerCase();
                  const priorityLower = String(t.priority || "normal").toLowerCase();
                  const isUnassigned = !t.assigned_to;
                  return (
                    <tr key={t.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <p className="font-semibold text-ink truncate">{t.subject}</p>
                        <p className="text-[11px] font-mono text-ash">
                          {t.ticket_number || t.id.slice(0, 8)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-ink">{t.user_name || "TapRent User"}</p>
                        <p className="text-[11px] text-ash">{t.user_email || t.user_id}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="capitalize text-charcoal font-medium">
                            {String(t.category || "general").replace(/_/g, " ")}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              PRIORITY_BADGE[priorityLower] || "bg-subtle text-charcoal"
                            }`}
                          >
                            {priorityLower}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {isUnassigned ? (
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            Unassigned
                          </span>
                        ) : (
                          <span className="text-charcoal font-medium">
                            {t.assigned_to_name || t.assignee_name || t.assigned_to?.slice(0, 8)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${
                            STATUS_BADGE[statusLower] || "bg-subtle text-charcoal border-hairline"
                          }`}
                        >
                          {statusLower.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate whitespace-nowrap">
                        {formatDateTime(t.updated_at || t.created_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {isUnassigned && (
                            <button
                              type="button"
                              disabled={claimMutation.isPending}
                              onClick={() => handleClaim(t.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand hover:bg-brand-dark text-white font-semibold text-[11px] cursor-pointer disabled:opacity-60"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Claim
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTicketId(t.id);
                              setReplyText("");
                              setIsInternalNote(false);
                              setAssigneeInput("");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-hairline bg-card hover:bg-subtle text-charcoal font-semibold text-[11px] cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Open
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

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

      {/* Ticket Thread Modal */}
      {selectedTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-hairline overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-hairline flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-ink truncate">
                    {activeTicket?.subject || "Support Ticket Thread"}
                  </h3>
                  {activeTicket?.ticket_number && (
                    <span className="font-mono text-[11px] text-ash bg-canvas px-2 py-0.5 rounded border border-hairline">
                      {activeTicket.ticket_number}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate mt-0.5">
                  {activeTicket?.user_name || "User"} · {activeTicket?.user_email || ""}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => refetchDetail()}
                  className="p-1.5 rounded-lg hover:bg-subtle text-slate cursor-pointer"
                  title="Refresh thread"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTicketId("")}
                  className="p-1.5 rounded-lg hover:bg-subtle text-slate cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Ticket Controls Bar */}
            {activeTicket && (
              <div className="px-5 py-3 bg-canvas border-b border-hairline flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate">Status:</span>
                  <select
                    value={activeTicket.status}
                    disabled={statusMutation.isPending}
                    onChange={(e) => handleStatusChange(e.target.value as SupportTicketStatus)}
                    className="tr-input h-8 px-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_on_user">Waiting on User</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  {!activeTicket.assigned_to && (
                    <button
                      type="button"
                      disabled={claimMutation.isPending}
                      onClick={() => handleClaim(activeTicket.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand text-white font-semibold text-[11px] cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Claim Ticket
                    </button>
                  )}
                </div>

                {isSuperAdmin && (
                  <form onSubmit={handleAssign} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={assigneeInput}
                      onChange={(e) => setAssigneeInput(e.target.value)}
                      placeholder="Assign Staff UUID..."
                      className="tr-input h-8 px-2.5 text-xs w-44"
                    />
                    <button
                      type="submit"
                      disabled={assignMutation.isPending || !assigneeInput.trim()}
                      className="px-2.5 h-8 rounded-lg bg-brand-dark text-white font-semibold text-[11px] disabled:opacity-50 cursor-pointer"
                    >
                      Assign
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Thread Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-canvas/40">
              {isLoadingDetail ? (
                <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate">
                  <Loader2 className="w-5 h-5 animate-spin text-brand" />
                  Loading conversation...
                </div>
              ) : activeMessages.length === 0 ? (
                <p className="text-center text-xs text-slate py-8">No messages yet.</p>
              ) : (
                activeMessages.map((msg) => {
                  const isStaff =
                    msg.sender_role === "admin" ||
                    msg.sender_role === "customer_support" ||
                    msg.sender_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-xl border text-xs ${
                        msg.is_internal_note
                          ? "bg-amber-50/80 border-amber-200"
                          : isStaff
                          ? "bg-brand-pale/40 border-brand/20 ml-8"
                          : "bg-card border-hairline mr-8"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-ink">
                            {msg.sender_name || (isStaff ? "Support Staff" : "User")}
                          </span>
                          {msg.is_internal_note && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-200/70 text-amber-900 text-[10px] font-semibold">
                              <Lock className="w-2.5 h-2.5" />
                              Internal Note
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-ash">
                          {formatDateTime(msg.created_at)}
                        </span>
                      </div>
                      <p className="text-charcoal whitespace-pre-wrap leading-relaxed">
                        {msg.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-hairline bg-card space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="rounded border-hairline text-brand focus:ring-brand"
                  />
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  Send as internal staff note (hidden from user)
                </label>
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    isInternalNote
                      ? "Write an internal note for support teammates..."
                      : "Write your reply to the user..."
                  }
                  className="tr-input flex-1 p-2.5 text-xs resize-none"
                />
                <button
                  type="submit"
                  disabled={replyMutation.isPending || !replyText.trim()}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50 ${
                    isInternalNote
                      ? "bg-amber-600 hover:bg-amber-700"
                      : "bg-brand hover:bg-brand-dark"
                  }`}
                >
                  {replyMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {isInternalNote ? "Add Note" : "Send Reply"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

