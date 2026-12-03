'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconBgColor?: string;
  iconTextColor?: string;
  subtext: string;
  subtextIcon?: LucideIcon;
  subtextColor?: string;
  valueTextColor?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  iconBgColor = 'bg-brand-pale border-brand/15',
  iconTextColor = 'text-brand',
  subtext,
  subtextIcon: SubIcon,
  subtextColor = 'text-brand',
  valueTextColor = 'text-ink',
}: StatCardProps) {
  return (
    <div className="tr-card p-5 transition-colors hover:border-brand/30">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-ash uppercase tracking-wider truncate">
            {title}
          </p>
          <h3 className={`text-2xl font-bold tracking-tight mt-2 ${valueTextColor}`}>
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-xl border shrink-0 ${iconBgColor}`}>
          <Icon className={`w-5 h-5 ${iconTextColor}`} />
        </div>
      </div>
      <div className={`mt-4 pt-3 border-t border-hairline flex items-center text-xs font-medium gap-1.5 ${subtextColor}`}>
        {SubIcon && <SubIcon className="w-3.5 h-3.5 shrink-0" />}
        <span className="truncate">{subtext}</span>
      </div>
    </div>
  );
}
