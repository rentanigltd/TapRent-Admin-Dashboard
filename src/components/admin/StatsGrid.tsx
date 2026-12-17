'use client';

import React from 'react';
import { Users, Building2, FileCheck, ShieldCheck, TrendingUp, Activity } from 'lucide-react';
import { StatCard } from './StatCard';
import { AdminStats } from '@/types/admin';

interface StatsGridProps {
  stats: AdminStats;
  isLoading: boolean;
}

function toSafeNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function formatCompactNaira(amount: number): string {
  if (amount >= 1_000_000_000) return `₦${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `₦${(amount / 1_000).toFixed(1)}K`;
  return `₦${amount.toLocaleString()}`;
}

export function StatsGrid({ stats, isLoading }: StatsGridProps) {
  const totalUsers = toSafeNumber(stats.total_users ?? stats.users?.total);
  const totalProperties = toSafeNumber(stats.total_properties);
  const pendingKyc = toSafeNumber(stats.pending_kyc_count ?? stats.verifications?.pending);
  const escrowOrRevenue = toSafeNumber(stats.escrow_volume_naira ?? stats.total_revenue);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      <StatCard
        title="Total Platform Users"
        value={isLoading ? '...' : totalUsers.toLocaleString()}
        icon={Users}
        subtext="+12.4% new registrations"
        subtextIcon={TrendingUp}
      />

      <StatCard
        title="Active Listings"
        value={isLoading ? '...' : totalProperties.toLocaleString()}
        icon={Building2}
        iconBgColor="bg-subtle border-hairline"
        iconTextColor="text-brand-dark"
        subtext="Active on search index"
        subtextIcon={Activity}
        subtextColor="text-slate"
      />

      <StatCard
        title="Pending KYC Audits"
        value={isLoading ? '...' : pendingKyc.toLocaleString()}
        icon={FileCheck}
        iconBgColor="bg-accent-pale border-accent/25"
        iconTextColor="text-accent-dark"
        subtext="Requires admin verification"
        subtextIcon={ShieldCheck}
        subtextColor="text-accent-dark"
        valueTextColor="text-accent-dark"
      />

      <StatCard
        title="Escrow Protected Volume"
        value={isLoading ? '...' : formatCompactNaira(escrowOrRevenue)}
        icon={ShieldCheck}
        subtext="100% Escrow Secured"
        subtextIcon={TrendingUp}
      />
    </div>
  );
}
