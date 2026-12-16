"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { useAdminLedger, useAdminLedgerItem } from "@/hooks/useAdminApi";
import { LedgerTransaction } from "@/types/admin";

const formatNgn = (val?: number | string, currency = "NGN") => {
  const num = Number(val ?? 0);
  const symbol = currency === "NGN" ? "₦" : `${currency} `;
  return Number.isNaN(num) ? `${symbol}0` : `${symbol}${num.toLocaleString("en-NG")}`;
};

const humanize = (val?: string) => {
  if (!val) return "—";
  return val
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatDateTime = (raw?: string) => {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_STYLES: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  reversed: "bg-slate-100 text-slate-700 border-slate-200",
};

function CopyableValue({ value, mono = true }: { value?: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);

  if (!value) return <span className="text-ash">—</span>;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
      <span className={`${mono ? "font-mono text-[11px]" : "font-medium"} text-ink truncate`}>
        {value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        title="Copy"
        className="text-ash hover:text-brand p-0.5 rounded transition-colors shrink-0 cursor-pointer"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-600" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
      </button>
    </span>
  );
}

export function SystemLedgerView() {
  const [page, setPage] = useState(1);
  const [selectedLedgerId, setSelectedLedgerId] = useState("");
  const [showRawJson, setShowRawJson] = useState(false);

  const ledgerQuery = useAdminLedger({ page, limit: 20 });
  const detailQuery = useAdminLedgerItem(selectedLedgerId);

  const items = ledgerQuery.data?.data?.transactions || [];
  const entry: LedgerTransaction | undefined = detailQuery.data?.data;

  const openDetail = (id: string) => {
    setShowRawJson(false);
    setSelectedLedgerId(id);
  };

  const closeDetail = () => {
    setSelectedLedgerId("");
    setShowRawJson(false);
  };

  const isCredit = entry?.entry_type?.toLowerCase() === "credit";
  const entryStatusKey = String(entry?.status || "pending").toLowerCase();
  const entryStatusBadge =
    STATUS_STYLES[entryStatusKey] || "bg-subtle text-charcoal border-hairline";

  return (
    <div className="space-y-5">
      <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-brand-dark" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">System-Wide Financial Ledger</h3>
              <p className="text-xs text-ash">
                Immutable platform credit and debit entries from /admin/ledger
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void ledgerQuery.refetch()}
            className="px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold text-charcoal hover:bg-subtle flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {ledgerQuery.isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span>Loading system ledger...</span>
          </div>
        ) : ledgerQuery.error ? (
          <div className="p-6 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {ledgerQuery.error instanceof Error
                ? ledgerQuery.error.message
                : "Unable to load system ledger."}
            </span>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-ash">
            No ledger entries returned by the server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas text-ash uppercase text-[10px] border-b border-hairline">
                <tr>
                  <th className="px-6 py-3">Reference / ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {items.map((item) => {
                  const rowStatus = String(item.status || "pending").toLowerCase();
                  const rowBadge =
                    STATUS_STYLES[rowStatus] || "bg-subtle text-charcoal border-hairline";
                  return (
                    <tr key={item.id} className="hover:bg-subtle/70">
                      <td className="px-6 py-3.5 font-bold text-ink">
                        {item.transaction_reference || item.id}
                      </td>
                      <td className="px-4 py-3.5 uppercase text-[11px] font-semibold text-slate">
                        {item.entry_type} · {humanize(item.transaction_category)}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-ink">
                        {formatNgn(item.amount, item.currency)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${rowBadge}`}
                        >
                          {rowStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-ash">
                        {formatDateTime(item.created_at)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openDetail(item.id)}
                          className="px-3 py-1.5 rounded-lg border border-hairline text-charcoal hover:bg-subtle font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {items.length > 0 && (
          <div className="px-6 py-3 border-t border-hairline flex items-center justify-between text-xs text-ash">
            <span>Page {page}</span>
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
                disabled={items.length < 20}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedLedgerId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs"
          onClick={closeDetail}
        >
          <div
            className="bg-card rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col border border-hairline overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-ink">Ledger Entry Detail</h4>
                {entry?.transaction_reference && (
                  <p className="text-[11px] font-mono text-ash truncate mt-0.5">
                    {entry.transaction_reference}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Close modal"
                className="text-silver hover:text-charcoal p-1.5 rounded-lg hover:bg-subtle cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-xs overflow-y-auto space-y-5">
              {detailQuery.isLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-5 h-5 animate-spin text-brand" />
                  <span>Loading ledger entry...</span>
                </div>
              ) : entry ? (
                <>
                  {/* Hero Amount & Status Summary */}
                  <div className="p-4 rounded-2xl bg-canvas border border-hairline space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isCredit
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-5 h-5" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate">
                            {humanize(entry.transaction_category)}
                          </p>
                          <p
                            className={`text-2xl font-bold tracking-tight mt-0.5 ${
                              isCredit ? "text-emerald-700" : "text-ink"
                            }`}
                          >
                            {isCredit ? "+" : "-"}
                            {formatNgn(entry.amount, entry.currency)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${entryStatusBadge}`}
                        >
                          {entryStatusKey}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-ash">
                          {entry.entry_type} · {entry.currency || "NGN"}
                        </span>
                      </div>
                    </div>

                    {/* Amount / Fee / Net Breakdown */}
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-hairline">
                      <div className="bg-card rounded-xl p-2.5 border border-hairline/70">
                        <p className="text-[10px] uppercase tracking-wider text-ash font-semibold">
                          Gross Amount
                        </p>
                        <p className="text-sm font-bold text-ink mt-0.5">
                          {formatNgn(entry.amount, entry.currency)}
                        </p>
                      </div>
                      <div className="bg-card rounded-xl p-2.5 border border-hairline/70">
                        <p className="text-[10px] uppercase tracking-wider text-ash font-semibold">
                          Platform Fee
                        </p>
                        <p className="text-sm font-bold text-amber-700 mt-0.5">
                          {formatNgn(entry.fee_amount, entry.currency)}
                        </p>
                      </div>
                      <div className="bg-card rounded-xl p-2.5 border border-hairline/70">
                        <p className="text-[10px] uppercase tracking-wider text-ash font-semibold">
                          Net Amount
                        </p>
                        <p className="text-sm font-bold text-brand-dark mt-0.5">
                          {formatNgn(entry.net_amount, entry.currency)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Narration */}
                  {entry.narration && (
                    <div className="p-3.5 rounded-xl bg-brand-pale/35 border border-brand/20">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark">
                        Narration / Description
                      </p>
                      <p className="text-xs font-medium text-ink mt-1 leading-relaxed">
                        {entry.narration}
                      </p>
                    </div>
                  )}

                  {/* Transaction Details */}
                  <div className="rounded-xl border border-hairline divide-y divide-hairline overflow-hidden">
                    <div className="px-4 py-2.5 flex items-center justify-between gap-4 bg-card">
                      <span className="text-slate shrink-0">Reference</span>
                      <CopyableValue value={entry.transaction_reference} />
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between gap-4 bg-card">
                      <span className="text-slate shrink-0">Payment Method</span>
                      <span className="font-semibold text-ink">
                        {humanize(entry.payment_method)}
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between gap-4 bg-card">
                      <span className="text-slate shrink-0">Source Entity</span>
                      <span className="font-semibold text-ink">
                        {humanize(entry.source_entity_type)}
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex items-center justify-between gap-4 bg-card">
                      <span className="text-slate shrink-0">Created At</span>
                      <span className="font-medium text-ink">
                        {formatDateTime(entry.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Technical Identifiers */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ash">
                      Identifiers &amp; Gateway Trace
                    </p>
                    <div className="rounded-xl border border-hairline divide-y divide-hairline overflow-hidden bg-canvas/50">
                      <div className="px-4 py-2 flex items-center justify-between gap-4">
                        <span className="text-slate shrink-0">Ledger Entry ID</span>
                        <CopyableValue value={entry.id} />
                      </div>
                      <div className="px-4 py-2 flex items-center justify-between gap-4">
                        <span className="text-slate shrink-0">User ID</span>
                        <CopyableValue value={entry.user_id} />
                      </div>
                      {entry.source_entity_id && (
                        <div className="px-4 py-2 flex items-center justify-between gap-4">
                          <span className="text-slate shrink-0">Source Entity ID</span>
                          <CopyableValue value={entry.source_entity_id} />
                        </div>
                      )}
                      {entry.bank_account_id && (
                        <div className="px-4 py-2 flex items-center justify-between gap-4">
                          <span className="text-slate shrink-0">Bank Account ID</span>
                          <CopyableValue value={entry.bank_account_id} />
                        </div>
                      )}
                      {entry.paystack_recipient_code && (
                        <div className="px-4 py-2 flex items-center justify-between gap-4">
                          <span className="text-slate shrink-0">Paystack Recipient</span>
                          <CopyableValue value={entry.paystack_recipient_code} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Collapsible Full Record Details */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowRawJson((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate hover:text-ink cursor-pointer"
                    >
                      {showRawJson ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      {showRawJson ? "Hide Additional Details" : "View Additional Details"}
                    </button>
                    {showRawJson && (
                      <div className="mt-2 p-3.5 rounded-xl bg-canvas border border-hairline grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                        {Object.entries(entry as unknown as Record<string, unknown>)
                          .filter(([, val]) => val !== null && val !== undefined && val !== "")
                          .map(([key, val]) => (
                            <div
                              key={key}
                              className="p-2.5 rounded-lg bg-card border border-hairline/70"
                            >
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-ash">
                                {key.replace(/_/g, " ")}
                              </p>
                              <p className="text-ink font-medium break-all mt-0.5">
                                {typeof val === "object"
                                  ? Object.entries(val as Record<string, unknown>)
                                      .map(([sk, sv]) => `${sk.replace(/_/g, " ")}: ${String(sv)}`)
                                      .join(" · ")
                                  : String(val)}
                              </p>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-ash">Unable to load ledger record.</p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-hairline bg-canvas flex justify-end">
              <button
                type="button"
                onClick={closeDetail}
                className="px-4 py-2 rounded-xl border border-hairline bg-card hover:bg-subtle font-semibold text-charcoal text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
