"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Loader2,
  Percent,
  RefreshCw,
  Save,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  useInspectionFeeSettings,
  useUpdateInspectionFeeSettings,
  useUpdateWithdrawalFeeSettings,
  useWithdrawalFeeSettings,
} from "@/hooks/useAdminApi";
import type { InspectionFeeSettings, WithdrawalFeeSettings } from "@/types/admin";

interface FeeSettingsViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function FeeSettingsView({ onSuccessToast, onErrorToast }: FeeSettingsViewProps) {
  const withdrawalQuery = useWithdrawalFeeSettings();
  const inspectionQuery = useInspectionFeeSettings();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <WithdrawalFeeCard
        data={withdrawalQuery.data?.data}
        isLoading={withdrawalQuery.isLoading}
        isFetching={withdrawalQuery.isFetching}
        error={withdrawalQuery.error}
        onRetry={async () => {
          await withdrawalQuery.refetch();
          onSuccessToast("Withdrawal fee settings refreshed.");
        }}
        onSuccessToast={onSuccessToast}
        onErrorToast={onErrorToast}
      />

      <InspectionFeeCard
        data={inspectionQuery.data?.data}
        isLoading={inspectionQuery.isLoading}
        isFetching={inspectionQuery.isFetching}
        error={inspectionQuery.error}
        onRetry={async () => {
          await inspectionQuery.refetch();
          onSuccessToast("Inspection fee settings refreshed.");
        }}
        onSuccessToast={onSuccessToast}
        onErrorToast={onErrorToast}
      />
    </div>
  );
}

function WithdrawalFeeCard({
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
  onSuccessToast,
  onErrorToast,
}: {
  data?: WithdrawalFeeSettings;
  isLoading: boolean;
  isFetching: boolean;
  error: unknown;
  onRetry: () => void | Promise<void>;
  onSuccessToast: (msg: string) => void;
  onErrorToast: (msg: string) => void;
}) {
  const updateMutation = useUpdateWithdrawalFeeSettings();
  const [prevData, setPrevData] = useState<WithdrawalFeeSettings | undefined>(undefined);
  const [feePercentage, setFeePercentage] = useState("");
  const [capAmount, setCapAmount] = useState("");
  const [minWithdrawal, setMinWithdrawal] = useState("");
  const [isActive, setIsActive] = useState(true);

  if (data && data !== prevData) {
    setPrevData(data);
    setFeePercentage(String(data.fee_percentage ?? ""));
    setCapAmount(String(data.cap_amount ?? ""));
    setMinWithdrawal(String(data.min_withdrawal_amount ?? ""));
    setIsActive(Boolean(data.is_active));
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const pct = Number(feePercentage);
    const cap = Number(capAmount);
    const min = Number(minWithdrawal);

    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      onErrorToast("Withdrawal fee percentage must be between 0 and 100.");
      return;
    }
    if (Number.isNaN(cap) || cap < 0) {
      onErrorToast("Maximum cap amount must be a valid non-negative number.");
      return;
    }
    if (Number.isNaN(min) || min < 0) {
      onErrorToast("Minimum withdrawal amount must be a valid non-negative number.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        fee_percentage: pct,
        cap_amount: cap,
        min_withdrawal_amount: min,
        is_active: isActive,
      });
      onSuccessToast("Withdrawal fee settings updated successfully.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update withdrawal fee settings.");
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden flex flex-col">
      <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-brand-dark" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Withdrawal Platform Fee</h3>
            <p className="text-xs text-ash">
              Controls wallet payout fee percentage, cap, and minimum threshold
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onRetry()}
          disabled={isFetching}
          className="p-2 text-ash hover:text-ink hover:bg-subtle rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          title="Reload withdrawal fee settings"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin text-brand" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
          <Loader2 className="w-4 h-4 animate-spin text-brand" />
          <span>Loading withdrawal fee configuration...</span>
        </div>
      ) : error ? (
        <div className="p-6 space-y-3 text-xs">
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {error instanceof Error ? error.message : "Unable to load withdrawal fee settings."}
            </span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 bg-brand hover:bg-brand-dark text-white font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs flex-1 flex flex-col">
          <div className="flex items-center justify-between p-3.5 bg-canvas border border-hairline rounded-xl">
            <div>
              <p className="font-semibold text-charcoal">Withdrawal Fee Active</p>
              <p className="text-[11px] text-ash">
                Apply platform withdrawal fee on wallet bank transfers
              </p>
            </div>
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#0F3D26] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-charcoal mb-1.5">
                Fee Percentage (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={feePercentage}
                onChange={(e) => setFeePercentage(e.target.value)}
                required
                className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1.5">
                Maximum Cap (NGN ₦)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={capAmount}
                onChange={(e) => setCapAmount(e.target.value)}
                required
                className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1.5">
              Minimum Withdrawal Amount (NGN ₦)
            </label>
            <input
              type="number"
              step="1"
              min="0"
              value={minWithdrawal}
              onChange={(e) => setMinWithdrawal(e.target.value)}
              required
              className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
          </div>

          {data?.updated_at && (
            <p className="text-[11px] text-silver">
              Last updated: {new Date(data.updated_at).toLocaleString()}
            </p>
          )}

          <div className="pt-2 mt-auto flex justify-end">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-4 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Withdrawal Fee</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function InspectionFeeCard({
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
  onSuccessToast,
  onErrorToast,
}: {
  data?: InspectionFeeSettings;
  isLoading: boolean;
  isFetching: boolean;
  error: unknown;
  onRetry: () => void | Promise<void>;
  onSuccessToast: (msg: string) => void;
  onErrorToast: (msg: string) => void;
}) {
  const updateMutation = useUpdateInspectionFeeSettings();
  const [prevData, setPrevData] = useState<InspectionFeeSettings | undefined>(undefined);
  const [isMonetized, setIsMonetized] = useState(true);
  const [platformPercentage, setPlatformPercentage] = useState("");
  const [minFeeNgn, setMinFeeNgn] = useState("");
  const [maxCapNgn, setMaxCapNgn] = useState("");

  if (data && data !== prevData) {
    setPrevData(data);
    setIsMonetized(Boolean(data.is_monetized));
    setPlatformPercentage(String(data.platform_percentage ?? ""));
    setMinFeeNgn(String(data.min_fee_ngn ?? ""));
    setMaxCapNgn(data.max_cap_ngn !== undefined ? String(data.max_cap_ngn) : "");
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const pct = Number(platformPercentage);
    const minFee = Number(minFeeNgn);
    const maxCap = maxCapNgn.trim() === "" ? undefined : Number(maxCapNgn);

    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      onErrorToast("Inspection platform commission must be between 0% and 100%.");
      return;
    }
    if (Number.isNaN(minFee) || minFee < 0) {
      onErrorToast("Minimum inspection fee must be a valid non-negative number.");
      return;
    }
    if (maxCap !== undefined && (Number.isNaN(maxCap) || maxCap < 0)) {
      onErrorToast("Maximum inspection cap must be a valid non-negative number.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        is_monetized: isMonetized,
        platform_percentage: pct,
        min_fee_ngn: minFee,
        ...(maxCap !== undefined ? { max_cap_ngn: maxCap } : {}),
      });
      onSuccessToast("Inspection fee settings updated successfully.");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update inspection fee settings.");
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden flex flex-col">
      <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
            <Percent className="w-5 h-5 text-brand-dark" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Inspection Platform Fee</h3>
            <p className="text-xs text-ash">
              Controls inspection monetization, platform commission %, minimum, and cap
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onRetry()}
          disabled={isFetching}
          className="p-2 text-ash hover:text-ink hover:bg-subtle rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          title="Reload inspection fee settings"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin text-brand" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
          <Loader2 className="w-4 h-4 animate-spin text-brand" />
          <span>Loading inspection fee configuration...</span>
        </div>
      ) : error ? (
        <div className="p-6 space-y-3 text-xs">
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {error instanceof Error ? error.message : "Unable to load inspection fee settings."}
            </span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 bg-brand hover:bg-brand-dark text-white font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs flex-1 flex flex-col">
          <div className="flex items-center justify-between p-3.5 bg-canvas border border-hairline rounded-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand" />
              <div>
                <p className="font-semibold text-charcoal">Inspection Monetization Enabled</p>
                <p className="text-[11px] text-ash">
                  Collect platform commission on paid inspection escrow release
                </p>
              </div>
            </div>
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isMonetized}
                onChange={(e) => setIsMonetized(e.target.checked)}
                className="w-4 h-4 accent-[#0F3D26] cursor-pointer"
              />
            </label>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1.5">
              Platform Commission Percentage (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={platformPercentage}
              onChange={(e) => setPlatformPercentage(e.target.value)}
              required
              className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-charcoal mb-1.5">
                Minimum Fee (NGN ₦)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={minFeeNgn}
                onChange={(e) => setMinFeeNgn(e.target.value)}
                required
                className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1.5">
                Maximum Cap (NGN ₦, optional)
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={maxCapNgn}
                onChange={(e) => setMaxCapNgn(e.target.value)}
                placeholder="No cap"
                className="w-full bg-canvas border border-hairline text-ink rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
          </div>

          {data?.updated_at && (
            <p className="text-[11px] text-silver">
              Last updated: {new Date(data.updated_at).toLocaleString()}
            </p>
          )}

          <div className="pt-2 mt-auto flex justify-end">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-4 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save Inspection Fee</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

