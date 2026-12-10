"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  useFinanceTransactionDetail,
  useFinanceTransactions,
  useRetryFinanceTransfer,
  useVerifyFinanceTransaction,
} from "@/hooks/useFinanceApi";
import { financeService } from "@/services/financeService";
import type { TransactionVerificationResult } from "@/types/finance";

interface FinanceTransactionsViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const formatNgn = (amount?: number) => `₦${Number(amount ?? 0).toLocaleString()}`;

export function FinanceTransactionsView({
  onSuccessToast,
  onErrorToast,
}: FinanceTransactionsViewProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentChannel, setPaymentChannel] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const [selectedTxnId, setSelectedTxnId] = useState("");
  const [verificationResult, setVerificationResult] =
    useState<TransactionVerificationResult | null>(null);

  const filters = {
    page,
    limit: 20,
    search: search.trim() || undefined,
    status: status || undefined,
    payment_channel: paymentChannel || undefined,
  };

  const txnsQuery = useFinanceTransactions(filters);
  const detailQuery = useFinanceTransactionDetail(selectedTxnId);
  const verifyMutation = useVerifyFinanceTransaction();
  const retryMutation = useRetryFinanceTransfer();

  const transactions = txnsQuery.data?.data?.transactions || [];

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const blob = await financeService.exportTransactionsCsv({
        search: filters.search,
        status: filters.status,
        payment_channel: filters.payment_channel,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `taprent-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      onSuccessToast("Transactions CSV downloaded.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to export CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleVerify = async (txnId: string) => {
    setVerificationResult(null);
    try {
      const res = await verifyMutation.mutateAsync(txnId);
      if (res.data) {
        setVerificationResult(res.data);
      }
      onSuccessToast(res.data?.summary_message || res.message || "Transaction verified.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to verify transaction.");
    }
  };

  const handleRetryTransfer = async (txnId: string) => {
    try {
      const res = await retryMutation.mutateAsync(txnId);
      onSuccessToast(res.message || "Transfer retry dispatched successfully.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to retry transfer.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-brand/20 bg-brand-pale/50 p-4 text-xs text-charcoal space-y-1">
        <p className="font-bold text-brand-dark">Transactions &amp; CSV Reconciliation Guide</p>
        <p className="text-[11px] leading-relaxed text-slate">
          Filter platform Paystack &amp; Wallet payments by status, channel, or category. Use <strong>Verify</strong> on any pending/abandoned transaction to reconcile directly with Paystack, or click <strong>Export CSV</strong> to download the filtered report for external bookkeeping.
        </p>
      </div>

      <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
        <div className="p-4 border-b border-hairline flex flex-wrap items-center gap-3 text-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by reference, user name, or property..."
              className="w-full bg-canvas border border-hairline rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal"
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <select
            value={paymentChannel}
            onChange={(e) => {
              setPaymentChannel(e.target.value);
              setPage(1);
            }}
            className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal"
          >
            <option value="">All Channels</option>
            <option value="paystack">Paystack</option>
            <option value="paystack_transfer">Paystack Transfer</option>
            <option value="wallet_balance">Wallet Balance</option>
          </select>

          <button
            type="button"
            onClick={() => void txnsQuery.refetch()}
            className="p-2 rounded-lg border border-hairline text-slate hover:bg-subtle cursor-pointer"
            title="Refresh transactions"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleExportCsv()}
            className="px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Export CSV</span>
          </button>
        </div>

        {txnsQuery.isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span>Loading financial transactions...</span>
          </div>
        ) : txnsQuery.error ? (
          <div className="p-6 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {txnsQuery.error instanceof Error
                ? txnsQuery.error.message
                : "Unable to load transactions."}
            </span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center text-xs text-ash">
            No transactions match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas text-ash uppercase text-[10px] border-b border-hairline">
                <tr>
                  <th className="px-6 py-3">Reference &amp; Date</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Category / Channel</th>
                  <th className="px-4 py-3">Gross / Fee / Net</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {transactions.map((tx) => (
                  <tr key={tx.app_txn_id} className="hover:bg-subtle/70">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-ink">{tx.transaction_reference}</p>
                      <p className="text-[11px] text-silver">
                        {new Date(tx.transaction_date).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-charcoal">
                      {tx.user_name || tx.user_id}
                    </td>
                    <td className="px-4 py-3.5 text-slate">
                      <p className="font-semibold text-charcoal">
                        {tx.category.replace(/_/g, " ")}
                      </p>
                      <p className="text-[11px] text-ash">{tx.payment_channel}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-ink">{formatNgn(tx.gross_amount)}</p>
                      <p className="text-[11px] text-ash">
                        Fee: {formatNgn(tx.platform_fee)} · Net: {formatNgn(tx.net_amount)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          tx.status === "completed" || tx.status === "success"
                            ? "bg-brand-pale text-brand border border-brand/25"
                            : tx.status === "failed"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTxnId(tx.app_txn_id);
                          setVerificationResult(null);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-hairline text-charcoal hover:bg-subtle font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect / Verify</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {transactions.length > 0 && (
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
                disabled={transactions.length < 20}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Detail + Dual-Mode Verify + Retry Transfer Modal */}
      {selectedTxnId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-xl max-h-[85vh] flex flex-col border border-hairline overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">
                Transaction Reconciliation &amp; Detail
              </h4>
              <button
                type="button"
                onClick={() => setSelectedTxnId("")}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading transaction detail...</span>
                </div>
              ) : detailQuery.data?.data ? (
                <>
                  <div className="p-4 rounded-xl bg-canvas border border-hairline grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-ash">Reference</p>
                      <p className="font-bold text-ink">
                        {detailQuery.data.data.transaction_reference}
                      </p>
                    </div>
                    <div>
                      <p className="text-ash">Status</p>
                      <p className="font-bold uppercase text-ink">
                        {detailQuery.data.data.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-ash">Gross / Platform Fee / Net</p>
                      <p className="font-bold text-ink">
                        {formatNgn(detailQuery.data.data.gross_amount)} /{" "}
                        {formatNgn(detailQuery.data.data.platform_fee)} /{" "}
                        {formatNgn(detailQuery.data.data.net_amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ash">Channel / Origin</p>
                      <p className="font-semibold text-charcoal">
                        {detailQuery.data.data.payment_channel} (
                        {detailQuery.data.data.record_origin || "ledger"})
                      </p>
                    </div>
                    {detailQuery.data.data.narration && (
                      <div className="col-span-2">
                        <p className="text-ash">Narration</p>
                        <p className="text-charcoal">{detailQuery.data.data.narration}</p>
                      </div>
                    )}
                  </div>

                  {verificationResult && (
                    <div className="p-4 rounded-xl bg-brand-pale border border-brand/25 space-y-1.5 text-emerald-950">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-brand" />
                        <span>Verification Result ({verificationResult.verification_mode})</span>
                      </div>
                      <p>{verificationResult.summary_message}</p>
                      <p className="text-[11px] text-brand-dark">
                        Status: {verificationResult.local_status_before} →{" "}
                        {verificationResult.local_status_after} · Gateway:{" "}
                        {verificationResult.gateway_status || "n/a"} · Ledger Balanced:{" "}
                        {String(verificationResult.ledger_balanced ?? true)}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={verifyMutation.isPending}
                      onClick={() => void handleVerify(detailQuery.data!.data!.app_txn_id)}
                      className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {verifyMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                      <span>Verify &amp; Reconcile</span>
                    </button>

                    {(detailQuery.data.data.status === "failed" ||
                      detailQuery.data.data.can_retry_transfer) && (
                      <button
                        type="button"
                        disabled={retryMutation.isPending}
                        onClick={() =>
                          void handleRetryTransfer(detailQuery.data!.data!.app_txn_id)
                        }
                        className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {retryMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="w-3.5 h-3.5" />
                        )}
                        <span>Retry Failed Payout</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-ash">Unable to load transaction detail.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

