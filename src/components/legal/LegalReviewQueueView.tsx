"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  History,
  Loader2,
  Mail,
  Phone,
  Printer,
  RefreshCw,
  Scale,
  Stamp,
  X,
} from "lucide-react";
import {
  useApproveLegalDocument,
  useLegalDocumentReview,
  useLegalReviewQueue,
} from "@/hooks/useLegalApi";
import { requireAdminAccess } from "@/lib/api-client";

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
  const [viewMode, setViewMode] = useState<"preview" | "fields">("preview");
  const [htmlPreview, setHtmlPreview] = useState<string>("");
  const [isLoadingHtml, setIsLoadingHtml] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const queueQuery = useLegalReviewQueue({
    page,
    limit: 20,
    document_type: docType || undefined,
  });
  const detailQuery = useLegalDocumentReview(selectedDocId);
  const approveMutation = useApproveLegalDocument();

  useEffect(() => {
    if (!selectedDocId) return;
    let cancelled = false;
    const loadHtml = async () => {
      setIsLoadingHtml(true);
      try {
        const access = requireAdminAccess();
        const base = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
        const res = await fetch(`${base}/documents/${encodeURIComponent(selectedDocId)}/html`, {
          headers: {
            Authorization: `Bearer ${access.token}`,
            Accept: "text/html, application/json",
          },
          signal: access.signal,
        });
        if (!res.ok) throw new Error("Preview unavailable");
        const contentType = res.headers.get("content-type") || "";
        const text = await res.text();
        let resolvedHtml = text;
        if (contentType.includes("application/json")) {
          try {
            const parsed = JSON.parse(text) as { data?: string | { html?: string }; html?: string };
            resolvedHtml =
              typeof parsed.data === "string"
                ? parsed.data
                : parsed.data?.html || parsed.html || "";
          } catch {
            resolvedHtml = "";
          }
        }
        const hideEmbeddedToolbarCss =
          "<style>.toolbar,.top-bar,.studio-bar,.no-print,[class*='toolbar'],[class*='action-bar']{display:none!important;}</style>";
        const sanitizedHtml = resolvedHtml
          ? resolvedHtml.includes("</head>")
            ? resolvedHtml.replace("</head>", `${hideEmbeddedToolbarCss}</head>`)
            : `${hideEmbeddedToolbarCss}${resolvedHtml}`
          : "";
        if (!cancelled) setHtmlPreview(sanitizedHtml);
      } catch {
        if (!cancelled) setHtmlPreview("");
      } finally {
        if (!cancelled) setIsLoadingHtml(false);
      }
    };
    void loadHtml();
    return () => {
      cancelled = true;
    };
  }, [selectedDocId]);

  const queue = queueQuery.data?.data?.queue || [];
  const pagination = queueQuery.data?.data?.pagination;

  const handlePrintPreview = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) {
      onErrorToast("Document preview is not ready to print.");
      return;
    }
    win.focus();
    win.print();
  };

  const handleDownloadPdf = async () => {
    if (!selectedDocId) return;
    setIsDownloadingPdf(true);
    try {
      const access = requireAdminAccess();
      const base = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
      const res = await fetch(`${base}/documents/${encodeURIComponent(selectedDocId)}/pdf`, {
        headers: {
          Authorization: `Bearer ${access.token}`,
          Accept: "application/pdf, application/json",
        },
        signal: access.signal,
      });
      if (!res.ok) {
        let errMsg = `PDF download failed (HTTP ${res.status})`;
        try {
          const errJson = (await res.json()) as { error?: string; message?: string };
          errMsg = errJson.error || errJson.message || errMsg;
        } catch {
          // ignore non-JSON error
        }
        throw new Error(errMsg);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeDoc?.document_number || selectedDocId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onSuccessToast("Official PDF downloaded.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Unable to download PDF.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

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

  const activeDoc = detailQuery.data?.data?.document;
  const contentObj = (activeDoc?.content || {}) as Record<string, unknown>;
  const requesterName =
    String(contentObj.landlord_name || contentObj.tenant_name || "").trim();
  const requesterPhone =
    String(contentObj.landlord_phone || contentObj.tenant_phone || "").trim();
  const requesterEmail =
    String(contentObj.landlord_email || contentObj.tenant_email || "").trim();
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
                      setHtmlPreview("");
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-4xl max-h-[92vh] flex flex-col border border-hairline overflow-hidden">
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
                  {/* Requester Contact Strip (Reach out directly instead of disapproving) */}
                  {(requesterName || requesterPhone || requesterEmail) && (
                    <div className="p-3.5 rounded-xl bg-brand-pale/60 border border-brand/25 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-dark">
                          Requester Contact (Follow up directly if clarification is needed)
                        </p>
                        <p className="font-bold text-ink mt-0.5">{requesterName || "Document Requester"}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {requesterPhone && (
                          <a
                            href={`tel:${requesterPhone.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-hairline text-charcoal font-semibold hover:border-brand hover:text-brand"
                          >
                            <Phone className="w-3.5 h-3.5 text-brand" />
                            <span>{requesterPhone}</span>
                          </a>
                        )}
                        {requesterEmail && (
                          <a
                            href={`mailto:${requesterEmail}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-hairline text-charcoal font-semibold hover:border-brand hover:text-brand"
                          >
                            <Mail className="w-3.5 h-3.5 text-brand" />
                            <span>{requesterEmail}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Full Document Preview vs Structured Fields Switch */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-sm text-ink">{activeDoc.title}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {viewMode === "preview" && htmlPreview && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrintPreview}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-hairline bg-card text-charcoal hover:bg-subtle inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print</span>
                          </button>
                          <button
                            type="button"
                            disabled={isDownloadingPdf}
                            onClick={() => void handleDownloadPdf()}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-brand/30 bg-brand-pale text-brand-dark hover:bg-brand/15 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            {isDownloadingPdf ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            <span>Download PDF</span>
                          </button>
                        </>
                      )}
                      <div className="inline-flex rounded-lg bg-subtle p-0.5 border border-hairline">
                        <button
                          type="button"
                          onClick={() => setViewMode("preview")}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                            viewMode === "preview"
                              ? "bg-card text-brand-dark shadow-2xs"
                              : "text-slate hover:text-ink"
                          }`}
                        >
                          Full Document View
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode("fields")}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                            viewMode === "fields"
                              ? "bg-card text-brand-dark shadow-2xs"
                              : "text-slate hover:text-ink"
                          }`}
                        >
                          Structured Particulars
                        </button>
                      </div>
                    </div>
                  </div>

                  {viewMode === "preview" ? (
                    <div className="rounded-xl border border-hairline bg-white overflow-hidden">
                      {isLoadingHtml ? (
                        <div className="h-80 flex items-center justify-center gap-2 text-ash">
                          <Loader2 className="w-4 h-4 animate-spin text-brand" />
                          <span>Rendering full legal document...</span>
                        </div>
                      ) : htmlPreview ? (
                        <iframe
                          ref={iframeRef}
                          title={activeDoc.title}
                          srcDoc={htmlPreview}
                          sandbox="allow-same-origin allow-modals"
                          className="w-full h-[420px] border-0 bg-white"
                        />
                      ) : (
                        <div className="p-6 text-center text-ash">
                          Formatted HTML preview is unavailable for this document. Switch to{" "}
                          <button
                            type="button"
                            onClick={() => setViewMode("fields")}
                            className="text-brand font-semibold underline cursor-pointer"
                          >
                            Structured Particulars
                          </button>{" "}
                          to inspect all fields.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {Object.entries(activeDoc.content || {})
                          .filter(([, v]) => v !== null && v !== undefined && v !== "")
                          .map(([k, v]) => (
                            <div key={k} className="bg-card border border-hairline/80 rounded-lg p-2.5">
                              <p className="text-[10px] uppercase font-semibold text-silver">
                                {k.replace(/_/g, " ")}
                              </p>
                              <div className="text-charcoal font-medium break-words mt-0.5">
                                {Array.isArray(v) ? (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {v.map((item, i) => (
                                      <span
                                        key={i}
                                        className="px-2 py-0.5 rounded-md bg-subtle border border-hairline text-[11px] text-charcoal"
                                      >
                                        {String(item)}
                                      </span>
                                    ))}
                                  </div>
                                ) : typeof v === "object" && v !== null ? (
                                  <div className="space-y-1 mt-1">
                                    {Object.entries(v as Record<string, unknown>)
                                      .filter(([, sv]) => sv !== null && sv !== undefined && sv !== "")
                                      .map(([sk, sv]) => (
                                        <p key={sk} className="text-[11px] text-slate">
                                          <strong className="capitalize text-charcoal">
                                            {sk.replace(/_/g, " ")}:
                                          </strong>{" "}
                                          {String(sv)}
                                        </p>
                                      ))}
                                  </div>
                                ) : (
                                  String(v)
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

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
                      Practitioner Endorsement Notes (Optional)
                    </label>
                    <textarea
                      value={decisionNotes}
                      onChange={(e) => setDecisionNotes(e.target.value)}
                      rows={3}
                      placeholder="Enter statutory verification notes or endorsement remarks before stamping..."
                      className="w-full bg-canvas border border-hairline rounded-lg p-3 focus:outline-none focus:border-[#1A5C3A] resize-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                    <p className="text-[11px] text-ash">
                      Need clarification? Call or email the requester above rather than rejecting the document.
                    </p>

                    <button
                      type="button"
                      disabled={approveMutation.isPending}
                      onClick={() => void handleApprove()}
                      className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
