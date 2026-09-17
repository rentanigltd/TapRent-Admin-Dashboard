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
  iconBgColor = 'bg-emerald-50 border-emerald-100',
  iconTextColor = 'text-emerald-700',
  subtext,
  subtextIcon: SubIcon,
  subtextColor = 'text-emerald-600',
  valueTextColor = 'text-slate-900',
}: StatCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <h3 className={`text-2xl font-bold mt-2 ${valueTextColor}`}>{value}</h3>
        </div>
        <div className={`p-2.5 rounded-lg border ${iconBgColor}`}>
          <Icon className={`w-5 h-5 ${iconTextColor}`} />
        </div>
      </div>
      <div className={`mt-4 flex items-center text-xs font-semibold gap-1 ${subtextColor}`}>
        {SubIcon && <SubIcon className="w-3.5 h-3.5" />}
        <span>{subtext}</span>
      </div>
    </div>
  );
}
