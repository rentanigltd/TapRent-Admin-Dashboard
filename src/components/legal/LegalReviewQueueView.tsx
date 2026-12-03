"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  History,
  Loader2,
  RefreshCw,
  Scale,
  Stamp,
  X,
  XCircle,
} from "lucide-react";
import {
  useApproveLegalDocument,
  useDisapproveLegalDocument,
  useLegalDocumentReview,
  useLegalReviewQueue,
} from "@/hooks/useLegalApi";

interface LegalReviewQueueViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const DOC_TYPE_OPTIONS = [
  { value: "", label: "All Document Types" },
  { value: "notice_to_quit", label: "Notice to Quit" },
  { value: "notice_of_owners_intention", label: "Notice of Owner's Intention" },
  { value: "final_notice_to_vacate", label: "Final Notice to Vacate" },
  { value: "tenancy_agreement", label: "Tenancy Agreement" },
  { value: "guarantor_form", label: "Guarantor Form" },
  { value: "property_inventory", label: "Property Inventory" },
];

export function LegalReviewQueueView({
  onSuccessToast,
  onErrorToast,
}: LegalReviewQueueViewProps) {
  const [page, setPage] = useState(1);
  const [docType, setDocType] = useState("");
  const [selectedDocId, setSelectedDocId] = useState("");
  const [decisionNotes, setDecisionNotes] = useState("");

  const queueQuery = useLegalReviewQueue({
    page,
    limit: 20,
    document_type: docType || undefined,
  });
  const detailQuery = useLegalDocumentReview(selectedDocId);
  const approveMutation = useApproveLegalDocument();
  const disapproveMutation = useDisapproveLegalDocument();

  const queue = queueQuery.data?.data?.queue || [];
  const pagination = queueQuery.data?.data?.pagination;

  const handleApprove = async () => {
    if (!selectedDocId) return;
    try {
      const res = await approveMutation.mutateAsync({
        documentId: selectedDocId,
        payload: {
          notes:
            decisionNotes.trim() ||
            "Statutory particulars verified; document approved and stamped for service.",
        },
      });
      onSuccessToast(res.message || "Document officially approved and stamped.");
      setSelectedDocId("");
      setDecisionNotes("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to approve document.");
    }
  };

  const handleDisapprove = async () => {
    if (!selectedDocId) return;
    if (!decisionNotes.trim()) {
      onErrorToast("Mandatory legal notes are required when requesting changes.");
      return;
    }
    try {
      const res = await disapproveMutation.mutateAsync({
        documentId: selectedDocId,
        payload: { notes: decisionNotes.trim() },
      });
      onSuccessToast(res.message || "Document review completed: changes requested.");
      setSelectedDocId("");
      setDecisionNotes("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to disapprove document.");
    }
  };

  const activeDoc = detailQuery.data?.data?.document;
  const history =
    detailQuery.data?.data?.audit_history || detailQuery.data?.data?.review_history || [];

  return (
    <div className="space-y-5">
      <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
              <Scale className="w-5 h-5 text-brand-dark" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">
                Open Legal Review Queue ({pagination?.total_records ?? queue.length})
              </h3>
              <p className="text-xs text-ash">
                Pending legal notices and tenancy documents awaiting practitioner vetting &amp;
                stamping
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <select
              value={docType}
              onChange={(e) => {
                setDocType(e.target.value);
                setPage(1);
              }}
              className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal"
            >
              {DOC_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void queueQuery.refetch()}
              className="p-2 rounded-lg border border-hairline text-slate hover:bg-subtle cursor-pointer"
              title="Refresh review queue"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {queueQuery.isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span>Loading legal review queue...</span>
          </div>
        ) : queueQuery.error ? (
          <div className="p-6 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {queueQuery.error instanceof Error
                ? queueQuery.error.message
                : "Unable to load legal review queue."}
            </span>
          </div>
        ) : queue.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-ink">Legal Queue Clear</p>
            <p className="text-xs text-ash">
              No pending documents currently require practitioner vetting.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {queue.map((doc) => {
              const content = doc.content || {};
              const tenantName = typeof content.tenant_name === "string" ? content.tenant_name : "";
              const companyName =
                typeof content.company_name === "string" ? content.company_name : "";

              return (
                <div
                  key={doc.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-subtle/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="w-4 h-4 text-brand shrink-0" />
                      <h4 className="text-sm font-bold text-ink">{doc.title}</h4>
                      <code className="px-2 py-0.5 rounded bg-subtle text-slate text-[10px]">
                        {doc.document_number}
                      </code>
                    </div>
                    <p className="text-xs text-ash">
                      Type:{" "}
                      <span className="font-semibold text-charcoal uppercase">
                        {doc.document_type.replace(/_/g, " ")}
                      </span>
                      {tenantName ? ` · Tenant: ${tenantName}` : ""}
                      {companyName ? ` · Issuer: ${companyName}` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDocId(doc.id);
                      setDecisionNotes("");
                    }}
                    className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect &amp; Vet</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {queue.length > 0 && (
          <div className="px-6 py-3 border-t border-hairline flex items-center justify-between text-xs text-ash">
            <span>
              Page {pagination?.current_page ?? page} of {pagination?.total_pages ?? 1}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination ? !pagination.has_next : queue.length < 20}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Document 360 Review & Stamping Modal */}
      {selectedDocId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-hairline overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-ink">
                  Legal Document 360 Review &amp; Stamping
                </h4>
                {activeDoc && (
                  <p className="text-[11px] text-ash">
                    {activeDoc.document_number} · {activeDoc.document_type.replace(/_/g, " ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocId("")}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading document particulars &amp; audit trail...</span>
                </div>
              ) : detailQuery.error ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
                  {detailQuery.error instanceof Error
                    ? detailQuery.error.message
                    : "Unable to load document review details."}
                </div>
              ) : activeDoc ? (
                <>
                  <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-2">
                    <p className="font-bold text-sm text-ink">{activeDoc.title}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {Object.entries(activeDoc.content || {})
                        .filter(([, v]) => v !== null && v !== undefined && v !== "")
                        .slice(0, 16)
                        .map(([k, v]) => (
                          <div key={k} className="bg-card border border-hairline/80 rounded-lg p-2.5">
                            <p className="text-[10px] uppercase font-semibold text-silver">
                              {k.replace(/_/g, " ")}
                            </p>
                            <p className="text-charcoal font-medium break-words mt-0.5">
                              {typeof v === "object" ? JSON.stringify(v) : String(v)}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>

                  {history.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-charcoal">
                        <History className="w-4 h-4 text-ash" />
                        <span>Audit History ({history.length})</span>
                      </div>
                      <div className="divide-y divide-hairline border border-hairline rounded-xl">
                        {history.map((item, idx) => (
                          <div key={item.id || idx} className="p-3 space-y-0.5">
                            <p className="font-semibold text-charcoal">
                              {item.action || item.status || "Review Entry"}{" "}
                              {item.reviewer_name ? `· ${item.reviewer_name}` : ""}
                            </p>
                            {item.notes && <p className="text-slate">{item.notes}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-charcoal">
                      Practitioner Endorsement / Deficiency Notes (mandatory for Disapprove)
                    </label>
                    <textarea
                      value={decisionNotes}
                      onChange={(e) => setDecisionNotes(e.target.value)}
                      rows={3}
                      placeholder="Enter statutory verification notes or required corrections..."
                      className="w-full bg-canvas border border-hairline rounded-lg p-3 focus:outline-none focus:border-[#1A5C3A] resize-none"
                    />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={approveMutation.isPending || disapproveMutation.isPending}
                      onClick={() => void handleDisapprove()}
                      className="px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {disapproveMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      <span>Disapprove (Request Changes)</span>
                    </button>

                    <button
                      type="button"
                      disabled={approveMutation.isPending || disapproveMutation.isPending}
                      onClick={() => void handleApprove()}
                      className="px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {approveMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Stamp className="w-4 h-4" />
                      )}
                      <span>Approve &amp; Stamp</span>
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
