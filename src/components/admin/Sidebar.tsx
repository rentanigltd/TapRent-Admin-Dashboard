'use client';

import React from 'react';
import {
  Building2,
  BarChart3,
  Users,
  UserPlus,
  FileCheck,
  Calendar,
  ShieldAlert,
  KeyRound,
  Wallet,
  Scale,
  Wrench,
  Percent,
  CreditCard,
  ArrowLeftRight,
  UserCircle2,
  Flag,
  BookOpen,
  Bell,
  LogOut,
} from 'lucide-react';

import { useAuth } from '@/providers/AuthProvider';

export type DashboardTab =
  | 'overview'
  | 'users'
  | 'staff'
  | 'verifications'
  | 'artisans'
  | 'fees'
  | 'billing'
  | 'moderation'
  | 'ledger'
  | 'push'
  | 'audit'
  | 'slots'
  | 'finance'
  | 'finance-wallets'
  | 'finance-transactions'
  | 'finance-profile'
  | 'legal'
  | 'legal-profile'
  | 'security';

interface SidebarProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  pendingKycCount: number;
}

const ROLE_SUBTITLE: Record<string, string> = {
  admin: 'Admin Control Portal',
  accountant: 'Finance & Accounting',
  legal_practitioner: 'Legal Review Suite',
};

export function Sidebar({ activeTab, setActiveTab, pendingKycCount }: SidebarProps) {
  const { user, logout } = useAuth();
  const role = user?.role || 'admin';
  const displayName = user?.full_name || 'TAPRENT Staff';
  const displayEmail = user?.email || 'staff@taprent.ng';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const navBtnClass = (tab: DashboardTab) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium cursor-pointer ${
      activeTab === tab
        ? 'bg-[#1A5C3A] text-white font-semibold shadow-xs'
        : 'text-emerald-100/80 hover:bg-[#1A5C3A]/60 hover:text-white'
    }`;

  return (
    <aside className="w-64 bg-[#0F3D26] text-white flex flex-col justify-between p-4 shadow-xl shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 border-b border-[#1A5C3A]/60 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#1A5C3A] flex items-center justify-center border border-emerald-400/30 shadow-inner">
            <Building2 className="w-6 h-6 text-emerald-200" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide text-white leading-tight">TAPRENT</h1>
            <p className="text-xs text-emerald-200/80 font-medium">
              {ROLE_SUBTITLE[role] || 'Staff Portal'}
            </p>
          </div>
        </div>

        {/* Role-Scoped Navigation Links */}
        <nav className="space-y-1">
          {role === 'admin' && (
            <>
              <button onClick={() => setActiveTab('overview')} className={navBtnClass('overview')}>
                <BarChart3 className="w-4 h-4 text-emerald-300" />
                Overview &amp; Analytics
              </button>

              <button onClick={() => setActiveTab('users')} className={navBtnClass('users')}>
                <Users className="w-4 h-4 text-emerald-300" />
                User Management
              </button>

              <button onClick={() => setActiveTab('staff')} className={navBtnClass('staff')}>
                <UserPlus className="w-4 h-4 text-emerald-300" />
                Onboard Staff
              </button>

              <button
                onClick={() => setActiveTab('verifications')}
                className={navBtnClass('verifications')}
              >
                <FileCheck className="w-4 h-4 text-emerald-300" />
                KYC &amp; Verifications
                {pendingKycCount > 0 && (
                  <span className="ml-auto bg-amber-400 text-amber-950 font-bold text-[10px] px-2 py-0.5 rounded-full">
                    {pendingKycCount}
                  </span>
                )}
              </button>

              <button onClick={() => setActiveTab('artisans')} className={navBtnClass('artisans')}>
                <Wrench className="w-4 h-4 text-emerald-300" />
                Artisan Approvals
              </button>

              <button onClick={() => setActiveTab('fees')} className={navBtnClass('fees')}>
                <Percent className="w-4 h-4 text-emerald-300" />
                Fee Settings
              </button>

              <button onClick={() => setActiveTab('billing')} className={navBtnClass('billing')}>
                <CreditCard className="w-4 h-4 text-emerald-300" />
                Billing &amp; Plans
              </button>

              <button
                onClick={() => setActiveTab('moderation')}
                className={navBtnClass('moderation')}
              >
                <Flag className="w-4 h-4 text-emerald-300" />
                Moderation &amp; Reviews
              </button>

              <button onClick={() => setActiveTab('ledger')} className={navBtnClass('ledger')}>
                <BookOpen className="w-4 h-4 text-emerald-300" />
                System Ledger
              </button>

              <button onClick={() => setActiveTab('push')} className={navBtnClass('push')}>
                <Bell className="w-4 h-4 text-emerald-300" />
                Push Broadcasts
              </button>

              <button onClick={() => setActiveTab('slots')} className={navBtnClass('slots')}>
                <Calendar className="w-4 h-4 text-emerald-300" />
                Inspection Slots
              </button>

              <button onClick={() => setActiveTab('audit')} className={navBtnClass('audit')}>
                <ShieldAlert className="w-4 h-4 text-emerald-300" />
                System Audit Logs
              </button>

              <div className="pt-3 mt-3 border-t border-[#1A5C3A]/50 space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-300/70">
                  Finance &amp; Treasury
                </p>
                <button onClick={() => setActiveTab('finance')} className={navBtnClass('finance')}>
                  <BarChart3 className="w-4 h-4 text-emerald-300" />
                  Finance Overview
                </button>
                <button
                  onClick={() => setActiveTab('finance-wallets')}
                  className={navBtnClass('finance-wallets')}
                >
                  <Wallet className="w-4 h-4 text-emerald-300" />
                  Wallets &amp; Freeze
                </button>
                <button
                  onClick={() => setActiveTab('finance-transactions')}
                  className={navBtnClass('finance-transactions')}
                >
                  <ArrowLeftRight className="w-4 h-4 text-emerald-300" />
                  Transactions &amp; CSV
                </button>
                <button onClick={() => setActiveTab('legal')} className={navBtnClass('legal')}>
                  <Scale className="w-4 h-4 text-emerald-300" />
                  Legal Review Queue
                </button>
              </div>
            </>
          )}

          {role === 'accountant' && (
            <>
              <button onClick={() => setActiveTab('finance')} className={navBtnClass('finance')}>
                <BarChart3 className="w-4 h-4 text-emerald-300" />
                Finance Overview
              </button>
              <button
                onClick={() => setActiveTab('finance-wallets')}
                className={navBtnClass('finance-wallets')}
              >
                <Wallet className="w-4 h-4 text-emerald-300" />
                Wallets &amp; Freeze
              </button>
              <button
                onClick={() => setActiveTab('finance-transactions')}
                className={navBtnClass('finance-transactions')}
              >
                <ArrowLeftRight className="w-4 h-4 text-emerald-300" />
                Transactions &amp; CSV
              </button>
              <button
                onClick={() => setActiveTab('finance-profile')}
                className={navBtnClass('finance-profile')}
              >
                <UserCircle2 className="w-4 h-4 text-emerald-300" />
                Accountant Profile
              </button>
            </>
          )}

          {role === 'legal_practitioner' && (
            <>
              <button onClick={() => setActiveTab('legal')} className={navBtnClass('legal')}>
                <Scale className="w-4 h-4 text-emerald-300" />
                Legal Review Queue
              </button>
              <button
                onClick={() => setActiveTab('legal-profile')}
                className={navBtnClass('legal-profile')}
              >
                <UserCircle2 className="w-4 h-4 text-emerald-300" />
                Legal Credentials
              </button>
            </>
          )}

          <div className="pt-3 mt-3 border-t border-[#1A5C3A]/50">
            <button onClick={() => setActiveTab('security')} className={navBtnClass('security')}>
              <KeyRound className="w-4 h-4 text-emerald-300" />
              Account Security
            </button>
          </div>
        </nav>
      </div>

      {/* Staff Footer */}
      <div className="pt-4 border-t border-[#1A5C3A]/60">
        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-950/40">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#1A5C3A] flex items-center justify-center font-bold text-xs shrink-0">
              {initials || 'ST'}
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
