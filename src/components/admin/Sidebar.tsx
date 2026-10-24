'use client';

import React from 'react';
import {
  Building2,
  BarChart3,
  Users,
  FileCheck,
  Calendar,
  ShieldAlert,
  LogOut,
} from 'lucide-react';

import { useAuth } from '@/providers/AuthProvider';

export type DashboardTab = 'overview' | 'users' | 'verifications' | 'audit' | 'slots';

interface SidebarProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  pendingKycCount: number;
}

export function Sidebar({ activeTab, setActiveTab, pendingKycCount }: SidebarProps) {
  const { user, logout } = useAuth();
  const displayName = user?.full_name || 'Super Admin';
  const displayEmail = user?.email || 'admin@renta.ng';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <aside className="w-64 bg-[#0F3D26] text-white flex flex-col justify-between p-4 shadow-xl shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 border-b border-[#1A5C3A]/50 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-400/30 shadow-inner">
            <Building2 className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide text-white leading-tight">RENTA</h1>
            <p className="text-xs text-emerald-200/70 font-medium">Admin Control Portal</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium ${
              activeTab === 'overview'
                ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-300" />
            Overview & Analytics
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium ${
              activeTab === 'users'
                ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-300" />
            User Management
          </button>

          <button
            onClick={() => setActiveTab('verifications')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium ${
              activeTab === 'verifications'
                ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
            }`}
          >
            <FileCheck className="w-4 h-4 text-emerald-300" />
            KYC & Verifications
            <span className="ml-auto bg-amber-500/90 text-amber-950 font-bold text-[10px] px-2 py-0.5 rounded-full">
              {pendingKycCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('slots')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium ${
              activeTab === 'slots'
                ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-300" />
            Inspection Slots
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium ${
              activeTab === 'audit'
                ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                : 'text-emerald-100/80 hover:bg-emerald-800/40 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-emerald-300" />
            System Audit Logs
          </button>
        </nav>
      </div>

      {/* Admin Footer */}
      <div className="pt-4 border-t border-[#1A5C3A]/50">
        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-950/40">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
              {initials || 'AD'}
            </div>
            <div className="text-left truncate">
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
              <p className="text-[10px] text-emerald-300 truncate">{displayEmail}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-emerald-300 hover:text-white p-1 rounded transition-colors cursor-pointer shrink-0"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
