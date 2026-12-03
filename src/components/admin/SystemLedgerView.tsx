"use client";

import React, { useState } from "react";
import { AlertCircle, BookOpen, Eye, Loader2, RefreshCw, X } from "lucide-react";
import { useAdminLedger, useAdminLedgerItem } from "@/hooks/useAdminApi";

const formatNgn = (val?: number | string) => {
  const num = Number(val ?? 0);
  return Number.isNaN(num) ? "₦0" : `₦${num.toLocaleString()}`;
};

export function SystemLedgerView() {
  const [page, setPage] = useState(1);
  const [selectedLedgerId, setSelectedLedgerId] = useState("");

  const ledgerQuery = useAdminLedger({ page, limit: 20 });
  const detailQuery = useAdminLedgerItem(selectedLedgerId);

  const items = ledgerQuery.data?.data?.transactions || [];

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
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-subtle/70">
                    <td className="px-6 py-3.5 font-bold text-ink">
                      {item.transaction_reference || item.id}
                    </td>
                    <td className="px-4 py-3.5 uppercase text-[11px] font-semibold text-slate">
                      {item.entry_type} · {item.transaction_category}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-ink">
                      {formatNgn(item.amount)}
                    </td>
                    <td className="px-4 py-3.5 uppercase text-[10px] font-bold text-charcoal">
                      {item.status}
                    </td>
                    <td className="px-4 py-3.5 text-ash">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLedgerId(item.id)}
                        className="px-3 py-1.5 rounded-lg border border-hairline text-charcoal hover:bg-subtle font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg border border-hairline overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">Ledger Entry Detail</h4>
              <button
                type="button"
                onClick={() => setSelectedLedgerId("")}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-6 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading ledger entry...</span>
                </div>
              ) : detailQuery.data?.data ? (
                <pre className="p-4 rounded-xl bg-canvas border border-hairline overflow-x-auto text-[11px] text-charcoal">
                  {JSON.stringify(detailQuery.data.data, null, 2)}
                </pre>
              ) : (
                <p className="text-ash">Unable to load ledger record.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
