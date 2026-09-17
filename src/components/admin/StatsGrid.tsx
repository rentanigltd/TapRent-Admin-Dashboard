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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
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
        iconBgColor="bg-blue-50 border-blue-100"
        iconTextColor="text-blue-700"
        subtext="Active on search index"
        subtextIcon={Activity}
        subtextColor="text-blue-600"
      />

      <StatCard
        title="Pending KYC Audits"
        value={isLoading ? '...' : stats.pending_kyc_count}
        icon={FileCheck}
        iconBgColor="bg-amber-50 border-amber-100"
        iconTextColor="text-amber-700"
        subtext="Requires admin verification"
        subtextIcon={ShieldCheck}
        subtextColor="text-amber-600"
        valueTextColor="text-amber-600"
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
