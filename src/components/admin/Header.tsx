"use client";

import React, { useState, useEffect } from "react";
import { Search, RefreshCw, Bell, X, Menu } from "lucide-react";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onRefresh: () => void;
  onOpenMobileMenu?: () => void;
}

export function Header({
  searchQuery,
  setSearchQuery,
  onRefresh,
  onOpenMobileMenu,
}: HeaderProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [prevSearch, setPrevSearch] = useState(searchQuery);

  if (searchQuery !== prevSearch) {
    setPrevSearch(searchQuery);
    setLocalSearch(searchQuery);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 350);
    return () => clearTimeout(timer);
  }, [localSearch, setSearchQuery]);

  return (
    <header className="h-16 bg-card/95 backdrop-blur-md border-b border-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-card text-ink hover:bg-subtle transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="relative w-full min-w-0">
          <Search className="w-4 h-4 text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search users by name, email, or phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            aria-label="Search users by name, email, or phone"
            className="tr-input h-10 w-full text-xs sm:text-sm pl-10 pr-9"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch("");
                setSearchQuery("");
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ash hover:text-ink p-1 rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onRefresh}
          className="tr-btn-secondary inline-flex h-10 items-center gap-1.5 px-3 sm:px-3.5 text-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate" />
          <span className="hidden sm:inline">Refresh Data</span>
        </button>

        {/* Live API Health Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-pale border border-brand/20">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs font-medium text-brand-dark">API Gateway: Online</span>
        </div>

        <button
          type="button"
          className="relative inline-flex h-10 w-10 items-center justify-center text-slate hover:text-ink rounded-xl border border-transparent hover:border-hairline hover:bg-subtle transition-colors cursor-pointer"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full ring-2 ring-card" />
        </button>
      </div>
    </header>
  );
}
