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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#0F3D26]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">System-Wide Financial Ledger</h3>
              <p className="text-xs text-slate-500">
                Immutable platform credit and debit entries from /admin/ledger
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void ledgerQuery.refetch()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {ledgerQuery.isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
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
          <div className="p-10 text-center text-xs text-slate-500">
            No ledger entries returned by the server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Reference / ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-bold text-slate-900">
                      {item.transaction_reference || item.id}
                    </td>
                    <td className="px-4 py-3.5 uppercase text-[11px] font-semibold text-slate-600">
                      {item.entry_type} · {item.transaction_category}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      {formatNgn(item.amount)}
                    </td>
                    <td className="px-4 py-3.5 uppercase text-[10px] font-bold text-slate-700">
                      {item.status}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLedgerId(item.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold inline-flex items-center gap-1 cursor-pointer"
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
          <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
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
                disabled={items.length < 20}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedLedgerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Ledger Entry Detail</h4>
              <button
                type="button"
                onClick={() => setSelectedLedgerId("")}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-6 flex items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
                  <span>Loading ledger entry...</span>
                </div>
              ) : detailQuery.data?.data ? (
                <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 overflow-x-auto text-[11px] text-slate-800">
                  {JSON.stringify(detailQuery.data.data, null, 2)}
                </pre>
              ) : (
                <p className="text-slate-500">Unable to load ledger record.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
