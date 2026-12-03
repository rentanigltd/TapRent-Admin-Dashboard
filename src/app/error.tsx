"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard runtime boundary caught error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-card rounded-2xl border border-hairline shadow-lg p-8 text-center space-y-4">
        <div className="w-14 h-14 bg-error-bg text-error rounded-2xl mx-auto flex items-center justify-center border border-error/20">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">Dashboard Render Error</h2>
          <p className="text-xs sm:text-sm text-slate mt-2 break-words leading-relaxed">
            {error?.message || "An unexpected error occurred while rendering this page."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="tr-btn-primary inline-flex h-10 items-center gap-2 px-4 text-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="tr-btn-secondary inline-flex h-10 items-center px-4 text-xs cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      </div>
    </div>
  );
}
