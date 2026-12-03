"use client";

import React from "react";
import {
  AlertCircle,
  Banknote,
  Landmark,
  Loader2,
  Lock,
  Percent,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { useFinanceFeeSettings, useFinanceOverview } from "@/hooks/useFinanceApi";

const formatNgn = (value?: unknown): string => {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "₦0";
  return `₦${num.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
};

export function FinanceOverviewView() {
  const overviewQuery = useFinanceOverview();
  const feeSettingsQuery = useFinanceFeeSettings();

  const overview = overviewQuery.data?.data;
  const feeData = feeSettingsQuery.data?.data;

  const kpiCards = [
    {
      label: "Total Wallet Balances",
      value: formatNgn(overview?.total_wallet_balance),
      icon: Banknote,
      tone: "text-[#0F3D26] bg-emerald-50",
    },
    {
      label: "Active Escrow Volume",
      value: formatNgn(overview?.total_escrow_balance),
      icon: Landmark,
      tone: "text-blue-700 bg-blue-50",
    },
    {
      label: "Platform Revenue",
      value: formatNgn(overview?.total_platform_revenue ?? overview?.total_gross_volume),
      icon: TrendingUp,
      tone: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Frozen Wallets / Failed Payouts",
      value: `${Number(overview?.frozen_wallets_count ?? 0)} frozen · ${Number(
        overview?.failed_payouts_count ?? 0
      )} failed`,
      icon: ShieldAlert,
      tone: "text-amber-700 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live Overview Metrics */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Treasury &amp; Ledger Snapshot</h3>
          <p className="text-xs text-slate-500">Live financial metrics from /finance/overview</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void overviewQuery.refetch();
            void feeSettingsQuery.refetch();
          }}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Snapshot</span>
        </button>
      </div>

      {overviewQuery.isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
          <span>Loading finance overview...</span>
        </div>
      ) : overviewQuery.error ? (
        <div className="bg-white rounded-2xl border border-red-200 p-6 text-xs text-red-700 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {overviewQuery.error instanceof Error
              ? overviewQuery.error.message
              : "Unable to load finance overview."}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.tone}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-lg font-bold text-slate-900 tracking-tight">{card.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Read-Only Fee & Pricing Policy */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
              <Percent className="w-4 h-4 text-[#0F3D26]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Active Platform Fee &amp; Pricing Schedule
              </h4>
              <p className="text-xs text-slate-500">Read-only reference for bookkeeping and reconciliation</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
            <Lock className="w-3 h-3" /> READ-ONLY
          </span>
        </div>

        {feeSettingsQuery.isLoading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
            <span>Loading fee schedule...</span>
          </div>
        ) : feeSettingsQuery.error ? (
          <div className="p-6 text-xs text-red-700">
            {feeSettingsQuery.error instanceof Error
              ? feeSettingsQuery.error.message
              : "Unable to load fee schedule."}
          </div>
        ) : (
          <div className="p-6 space-y-5 text-xs">
            {feeData?.withdrawal_fee_settings && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-slate-500">Withdrawal Fee %</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {feeData.withdrawal_fee_settings.fee_percentage}%
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Fee Cap</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {formatNgn(feeData.withdrawal_fee_settings.cap_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Min Withdrawal</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {formatNgn(feeData.withdrawal_fee_settings.min_withdrawal_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Status</p>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      feeData.withdrawal_fee_settings.is_active
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {feeData.withdrawal_fee_settings.is_active ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>
              </div>
            )}

            {Array.isArray(feeData?.platform_services) && feeData.platform_services.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {feeData.platform_services.map((svc) => (
                  <div
                    key={svc.code}
                    className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{svc.name}</p>
                      <code className="text-[10px] text-slate-500">{svc.code}</code>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        svc.is_monetized
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {svc.is_monetized ? "MONETIZED" : "FREE"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

