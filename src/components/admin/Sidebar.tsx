'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import {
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
  Smartphone,
  Headphones,
  RotateCcw,
  LogOut,
  X,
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
  | 'app-version'
  | 'audit'
  | 'slots'
  | 'inspection-refunds'
  | 'support'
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
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const ROLE_SUBTITLE: Record<string, string> = {
  admin: 'Admin Control Portal',
  accountant: 'Finance & Accounting',
  legal_practitioner: 'Legal Review Suite',
  customer_support: 'Customer Support Desk',
};

export function Sidebar({
  activeTab,
  setActiveTab,
  pendingKycCount,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const role = user?.role || 'admin';
  const displayName = user?.full_name || 'TapRent Staff';
  const displayEmail = user?.email || 'staff@taprent.ng';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!mobileOpen || !onCloseMobile) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleSelectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    onCloseMobile?.();
  };

  const navBtnClass = (tab: DashboardTab) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors font-medium cursor-pointer ${
      activeTab === tab
        ? 'bg-brand text-white font-semibold shadow-xs ring-1 ring-white/15'
        : 'text-white/75 hover:bg-white/10 hover:text-white'
    }`;

  const iconClass = (tab: DashboardTab) =>
    `w-4 h-4 shrink-0 ${activeTab === tab ? 'text-white' : 'text-brand-light/70'}`;

  const sidebarContent = (
    <aside
      aria-label="Primary portal navigation"
      className="w-64 bg-brand-dark text-white flex flex-col justify-between p-4 shrink-0 h-full overflow-y-auto border-r border-brand-deep/80"
    >
      <div>
        {/* Brand Header (Aligned with TapRent Landing Page) */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-4 pt-1 border-b border-white/12 mb-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/brand/app-logo.jpg"
              alt="TapRent logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-cover ring-1 ring-white/20 shrink-0"
              priority
            />
            <div className="min-w-0">
              <h1 className="font-semibold text-base tracking-tight text-white leading-tight truncate">
                TapRent
              </h1>
              <p className="text-[11px] text-white/65 font-medium truncate">
                {ROLE_SUBTITLE[role] || 'Staff Portal'}
              </p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Role-Scoped Navigation Links */}
        <nav className="space-y-1">
          {role === 'admin' && (
            <>
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                Operations
              </p>
              <button onClick={() => handleSelectTab('overview')} className={navBtnClass('overview')}>
                <BarChart3 className={iconClass('overview')} />
                Overview &amp; Analytics
              </button>

              <button onClick={() => handleSelectTab('users')} className={navBtnClass('users')}>
                <Users className={iconClass('users')} />
                User Management
              </button>

              <button onClick={() => handleSelectTab('staff')} className={navBtnClass('staff')}>
                <UserPlus className={iconClass('staff')} />
                Onboard Staff
              </button>

              <button
                onClick={() => handleSelectTab('verifications')}
                className={navBtnClass('verifications')}
              >
                <FileCheck className={iconClass('verifications')} />
                <span className="truncate">KYC &amp; Verifications</span>
                {pendingKycCount > 0 && (
                  <span className="ml-auto bg-accent-pale text-accent-dark font-semibold text-[10px] px-2 py-0.5 rounded-full">
                    {pendingKycCount}
                  </span>
                )}
              </button>

              <button onClick={() => handleSelectTab('artisans')} className={navBtnClass('artisans')}>
                <Wrench className={iconClass('artisans')} />
                Artisan Approvals
              </button>

              <button onClick={() => handleSelectTab('fees')} className={navBtnClass('fees')}>
                <Percent className={iconClass('fees')} />
                Fee Settings
              </button>

              <button onClick={() => handleSelectTab('billing')} className={navBtnClass('billing')}>
                <CreditCard className={iconClass('billing')} />
                Billing &amp; Plans
              </button>

              <button
                onClick={() => handleSelectTab('moderation')}
                className={navBtnClass('moderation')}
              >
                <Flag className={iconClass('moderation')} />
                Moderation &amp; Reviews
              </button>

              <button onClick={() => handleSelectTab('ledger')} className={navBtnClass('ledger')}>
                <BookOpen className={iconClass('ledger')} />
                System Ledger
              </button>

              <button onClick={() => handleSelectTab('push')} className={navBtnClass('push')}>
                <Bell className={iconClass('push')} />
                Push Broadcasts
              </button>

              <button onClick={() => handleSelectTab('app-version')} className={navBtnClass('app-version')}>
                <Smartphone className={iconClass('app-version')} />
                App Version
              </button>

              <button onClick={() => handleSelectTab('slots')} className={navBtnClass('slots')}>
                <Calendar className={iconClass('slots')} />
                Inspection Slots
              </button>

              <button
                onClick={() => handleSelectTab('inspection-refunds')}
                className={navBtnClass('inspection-refunds')}
              >
                <RotateCcw className={iconClass('inspection-refunds')} />
                Inspection Refunds
              </button>

              <button onClick={() => handleSelectTab('support')} className={navBtnClass('support')}>
                <Headphones className={iconClass('support')} />
                Support Desk
              </button>

              <button onClick={() => handleSelectTab('audit')} className={navBtnClass('audit')}>
                <ShieldAlert className={iconClass('audit')} />
                System Audit Logs
              </button>

              <div className="pt-3 mt-3 border-t border-white/12 space-y-1">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                  Finance &amp; Legal
                </p>
                <button onClick={() => handleSelectTab('finance')} className={navBtnClass('finance')}>
                  <BarChart3 className={iconClass('finance')} />
                  Finance Overview
                </button>
                <button
                  onClick={() => handleSelectTab('finance-wallets')}
                  className={navBtnClass('finance-wallets')}
                >
                  <Wallet className={iconClass('finance-wallets')} />
                  Wallets &amp; Freeze
                </button>
                <button
                  onClick={() => handleSelectTab('finance-transactions')}
                  className={navBtnClass('finance-transactions')}
                >
                  <ArrowLeftRight className={iconClass('finance-transactions')} />
                  Transactions &amp; CSV
                </button>
                <button onClick={() => handleSelectTab('legal')} className={navBtnClass('legal')}>
                  <Scale className={iconClass('legal')} />
                  Legal Review Queue
                </button>
              </div>
            </>
          )}

          {role === 'accountant' && (
            <>
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                Treasury Workspace
              </p>
              <button onClick={() => handleSelectTab('finance')} className={navBtnClass('finance')}>
                <BarChart3 className={iconClass('finance')} />
                Finance Overview
              </button>
              <button
                onClick={() => handleSelectTab('finance-wallets')}
                className={navBtnClass('finance-wallets')}
              >
                <Wallet className={iconClass('finance-wallets')} />
                Wallets &amp; Freeze
              </button>
              <button
                onClick={() => handleSelectTab('finance-transactions')}
                className={navBtnClass('finance-transactions')}
              >
                <ArrowLeftRight className={iconClass('finance-transactions')} />
                Transactions &amp; CSV
              </button>
              <button
                onClick={() => handleSelectTab('inspection-refunds')}
                className={navBtnClass('inspection-refunds')}
              >
                <RotateCcw className={iconClass('inspection-refunds')} />
                Inspection Refunds
              </button>
              <button
                onClick={() => handleSelectTab('finance-profile')}
                className={navBtnClass('finance-profile')}
              >
                <UserCircle2 className={iconClass('finance-profile')} />
                Accountant Profile
              </button>
            </>
          )}

          {role === 'legal_practitioner' && (
            <>
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                Legal Workspace
              </p>
              <button onClick={() => handleSelectTab('legal')} className={navBtnClass('legal')}>
                <Scale className={iconClass('legal')} />
                Legal Review Queue
              </button>
              <button
                onClick={() => handleSelectTab('legal-profile')}
                className={navBtnClass('legal-profile')}
              >
                <UserCircle2 className={iconClass('legal-profile')} />
                Legal Credentials
              </button>
            </>
          )}

          {role === 'customer_support' && (
            <>
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                Support Workspace
              </p>
              <button onClick={() => handleSelectTab('support')} className={navBtnClass('support')}>
                <Headphones className={iconClass('support')} />
                Support Desk
              </button>
            </>
          )}

          <div className="pt-3 mt-3 border-t border-white/12">
            <button onClick={() => handleSelectTab('security')} className={navBtnClass('security')}>
              <KeyRound className={iconClass('security')} />
              Account Security
            </button>
          </div>
        </nav>
      </div>

      {/* Staff Footer */}
      <div className="pt-4 mt-4 border-t border-white/12">
        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-brand-deep/80 ring-1 ring-white/10">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center font-semibold text-xs text-white shrink-0 ring-1 ring-white/15">
              {initials || 'ST'}
            </div>
            <div className="text-left truncate">
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
              <p className="text-[11px] text-white/60 truncate">{displayEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="text-white/70 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <div className="hidden lg:block lg:sticky lg:top-0 lg:h-screen shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation drawer"
        >
          <div
            className="fixed inset-0 bg-brand-deep/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
