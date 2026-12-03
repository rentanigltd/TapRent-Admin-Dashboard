'use client';

import React from 'react';
import { Users, Building2, FileCheck, ShieldCheck, TrendingUp, Activity } from 'lucide-react';
import { StatCard } from './StatCard';
import { AdminStats } from '@/types/admin';

interface StatsGridProps {
  stats: AdminStats;
  isLoading: boolean;
}

export function StatsGrid({ stats, isLoading }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      <StatCard
        title="Total Platform Users"
        value={isLoading ? '...' : stats.total_users.toLocaleString()}
        icon={Users}
        subtext="+12.4% new registrations"
        subtextIcon={TrendingUp}
      />

      <StatCard
        title="Active Listings"
        value={isLoading ? '...' : stats.total_properties.toLocaleString()}
        icon={Building2}
        iconBgColor="bg-subtle border-hairline"
        iconTextColor="text-brand-dark"
        subtext="Active on search index"
        subtextIcon={Activity}
        subtextColor="text-slate"
      />

      <StatCard
        title="Pending KYC Audits"
        value={isLoading ? '...' : stats.pending_kyc_count}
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
        value={`₦${(stats.escrow_volume_naira / 1000000).toFixed(1)}M`}
        icon={ShieldCheck}
        subtext="100% Escrow Secured"
        subtextIcon={TrendingUp}
      />
    </div>
  );
}
