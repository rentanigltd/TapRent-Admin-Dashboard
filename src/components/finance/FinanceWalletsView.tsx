"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Eye,
  History,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  Unlock,
  Wallet,
  X,
} from "lucide-react";
import {
  useFinanceFreezeLogs,
  useFinanceWalletDetail,
  useFinanceWallets,
  useFreezeWallet,
  useUnfreezeWallet,
} from "@/hooks/useFinanceApi";
import type { FinanceWalletSummary } from "@/types/finance";

interface FinanceWalletsViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const formatNgn = (amount?: number) => `₦${Number(amount ?? 0).toLocaleString()}`;

export function FinanceWalletsView({ onSuccessToast, onErrorToast }: FinanceWalletsViewProps) {
  const [subTab, setSubTab] = useState<"wallets" | "logs">("wallets");
  const [search, setSearch] = useState("");
  const [frozenFilter, setFrozenFilter] = useState<"all" | "frozen" | "active">("all");
  const [page, setPage] = useState(1);

  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [freezeAction, setFreezeAction] = useState<{
    wallet: FinanceWalletSummary;
    mode: "freeze" | "unfreeze";
  } | null>(null);
  const [actionNote, setActionNote] = useState("");

  const walletsQuery = useFinanceWallets({
    page,
    limit: 20,
    search: search.trim() || undefined,
    is_frozen: frozenFilter === "all" ? undefined : frozenFilter === "frozen",
  });
  const detailQuery = useFinanceWalletDetail(selectedUserId);
  const logsQuery = useFinanceFreezeLogs();
  const freezeMutation = useFreezeWallet();
  const unfreezeMutation = useUnfreezeWallet();

  const wallets = walletsQuery.data?.data?.wallets || [];
  const freezeLogs = Array.isArray(logsQuery.data?.data) ? logsQuery.data.data : [];

  const handleConfirmFreezeAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!freezeAction) return;
    if (!actionNote.trim()) {
      onErrorToast("An audit note is required to freeze or unfreeze a wallet.");
      return;
    }

    try {
      if (freezeAction.mode === "freeze") {
        await freezeMutation.mutateAsync({
          userId: freezeAction.wallet.user_id,
          note: actionNote.trim(),
        });
        onSuccessToast(`Wallet frozen for ${freezeAction.wallet.name}.`);
      } else {
        await unfreezeMutation.mutateAsync({
          userId: freezeAction.wallet.user_id,
          note: actionNote.trim(),
        });
        onSuccessToast(`Wallet unfrozen for ${freezeAction.wallet.name}.`);
      }
      setFreezeAction(null);
      setActionNote("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Wallet freeze action failed.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-card border border-hairline p-1">
          <button
            type="button"
            onClick={() => setSubTab("wallets")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "wallets"
                ? "bg-brand-dark text-white"
                : "text-slate hover:text-ink"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>User Wallets</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logs")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              subTab === "logs"
                ? "bg-brand-dark text-white"
                : "text-slate hover:text-ink"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Freeze Audit Logs</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            void walletsQuery.refetch();
            void logsQuery.refetch();
          }}
          className="px-3 py-1.5 rounded-lg border border-hairline bg-card text-xs font-semibold text-charcoal hover:bg-subtle flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {subTab === "wallets" ? (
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
                placeholder="Search wallet holder by name, email, or phone..."
                className="w-full bg-canvas border border-hairline rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>

            <select
              value={frozenFilter}
              onChange={(e) => {
                setFrozenFilter(e.target.value as "all" | "frozen" | "active");
                setPage(1);
              }}
              className="bg-canvas border border-hairline rounded-lg px-3 py-2 font-medium text-charcoal focus:outline-none focus:border-[#1A5C3A]"
            >
              <option value="all">All Wallet States</option>
              <option value="active">Active Wallets</option>
              <option value="frozen">Frozen Wallets</option>
            </select>
          </div>

          {walletsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
              <Loader2 className="w-4 h-4 animate-spin text-brand" />
              <span>Loading user wallets...</span>
            </div>
          ) : walletsQuery.error ? (
            <div className="p-6 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {walletsQuery.error instanceof Error
                  ? walletsQuery.error.message
                  : "Failed to load wallets."}
              </span>
            </div>
          ) : wallets.length === 0 ? (
            <div className="p-10 text-center text-xs text-ash">
              No wallets match the selected filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas text-ash uppercase text-[10px] border-b border-hairline">
                  <tr>
                    <th className="px-6 py-3">Account Holder</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Available</th>
                    <th className="px-4 py-3">Escrow / Pending</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {wallets.map((w) => (
                    <tr key={w.user_id} className="hover:bg-subtle/70">
                      <td className="px-6 py-3.5">
                        <p className="font-bold text-ink">{w.name}</p>
                        <p className="text-[11px] text-ash">{w.email}</p>
                      </td>
                      <td className="px-4 py-3.5 uppercase text-[11px] font-semibold text-slate">
                        {w.role}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-ink">
                        {formatNgn(w.individual_wallet_balance)}
                      </td>
                      <td className="px-4 py-3.5 text-slate">
                        {formatNgn(w.escrow_balance)} / {formatNgn(w.pending_balance)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            w.is_frozen
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-brand-pale text-brand border border-brand/25"
                          }`}
                        >
                          {w.is_frozen ? "FROZEN" : "ACTIVE"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUserId(w.user_id)}
                            className="px-2.5 py-1.5 rounded-lg border border-hairline text-charcoal hover:bg-subtle font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFreezeAction({
                                wallet: w,
                                mode: w.is_frozen ? "unfreeze" : "freeze",
                              });
                              setActionNote("");
                            }}
                            className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer ${
                              w.is_frozen
                                ? "bg-brand-pale text-brand-dark border border-brand/25 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                            }`}
                          >
                            {w.is_frozen ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Unfreeze</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Freeze</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {wallets.length > 0 && (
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
                  disabled={wallets.length < 20}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-hairline disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
          {logsQuery.isLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
              <Loader2 className="w-4 h-4 animate-spin text-brand" />
              <span>Loading wallet freeze logs...</span>
            </div>
          ) : freezeLogs.length === 0 ? (
            <div className="p-10 text-center text-xs text-ash">
              No wallet freeze/unfreeze events recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-hairline text-xs">
              {freezeLogs.map((log) => (
                <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          log.action === "freeze"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-brand-pale text-brand border border-brand/25"
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="font-bold text-ink">
                        {log.target_user_name || log.target_user_id}
                      </span>
                      <span className="text-silver">by {log.actor_name || log.actor_id}</span>
                    </div>
                    {log.note && <p className="text-slate">{log.note}</p>}
                  </div>
                  <span className="text-[11px] text-silver">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Wallet 360 Detail Modal */}
      {selectedUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col border border-hairline overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">Wallet 360 Detail</h4>
              <button
                type="button"
                onClick={() => setSelectedUserId("")}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {detailQuery.isLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-ash">
                  <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  <span>Loading wallet details...</span>
                </div>
              ) : detailQuery.data?.data ? (
                <>
                  <div className="p-4 rounded-xl bg-canvas border border-hairline grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-ash">Holder</p>
                      <p className="font-bold text-ink">
                        {detailQuery.data.data.user_wallet.name}
                      </p>
                      <p className="text-[11px] text-ash">
                        {detailQuery.data.data.user_wallet.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-ash">Available / Escrow</p>
                      <p className="font-bold text-ink">
                        {formatNgn(detailQuery.data.data.user_wallet.individual_wallet_balance)}
                      </p>
                      <p className="text-[11px] text-ash">
                        Escrow: {formatNgn(detailQuery.data.data.user_wallet.escrow_balance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-ash">Linked Bank</p>
                      <p className="font-bold text-ink">
                        {detailQuery.data.data.user_wallet.masked_bank_account?.bank_name || "None"}
                      </p>
                      <p className="text-[11px] text-ash">
                        {detailQuery.data.data.user_wallet.masked_bank_account
                          ?.masked_account_number || "—"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-charcoal mb-2">
                      Recent Transactions ({detailQuery.data.data.recent_transactions?.length || 0})
                    </h5>
                    {(detailQuery.data.data.recent_transactions || []).length === 0 ? (
                      <p className="text-ash">No recent transactions.</p>
                    ) : (
                      <div className="divide-y divide-hairline border border-hairline rounded-xl">
                        {detailQuery.data.data.recent_transactions.slice(0, 8).map((tx) => (
                          <div
                            key={tx.app_txn_id}
                            className="px-4 py-2.5 flex items-center justify-between"
                          >
                            <div>
                              <p className="font-semibold text-charcoal">
                                {tx.transaction_reference}
                              </p>
                              <p className="text-[11px] text-ash">
                                {tx.category} · {tx.payment_channel}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-ink">
                                {formatNgn(tx.gross_amount)}
                              </p>
                              <p className="text-[10px] uppercase text-ash">{tx.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-ash">Unable to load wallet detail.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Freeze / Unfreeze Confirmation Modal */}
      {freezeAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md border border-hairline overflow-hidden">
            <div className="px-5 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">
                {freezeAction.mode === "freeze" ? "Freeze Wallet" : "Unfreeze Wallet"} —{" "}
                {freezeAction.wallet.name}
              </h4>
              <button
                type="button"
                onClick={() => setFreezeAction(null)}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmFreezeAction} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-charcoal mb-1.5">
                  Audit Note / Justification *
                </label>
                <textarea
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  rows={3}
                  required
                  placeholder="Enter the reason for this wallet status change..."
                  className="w-full bg-canvas border border-hairline rounded-lg p-3 focus:outline-none focus:border-[#1A5C3A] resize-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFreezeAction(null)}
                  className="px-4 py-2 rounded-lg border border-hairline text-slate font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={freezeMutation.isPending || unfreezeMutation.isPending}
                  className={`px-4 py-2 rounded-lg text-white font-bold cursor-pointer disabled:opacity-50 ${
                    freezeAction.mode === "freeze"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-brand hover:bg-brand-dark"
                  }`}
                >
                  {freezeMutation.isPending || unfreezeMutation.isPending
                    ? "Processing..."
                    : freezeAction.mode === "freeze"
                      ? "Confirm Freeze"
                      : "Confirm Unfreeze"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

