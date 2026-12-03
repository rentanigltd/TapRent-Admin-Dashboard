"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-brand shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-error shrink-0" />,
    info: <Info className="w-4 h-4 text-accent-dark shrink-0" />,
  };

  const bgStyles = {
    success: "bg-brand-pale border-brand/25 text-brand-deep",
    error: "bg-error-bg border-error/25 text-error",
    info: "bg-accent-pale border-accent/30 text-ink",
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 max-w-md w-[calc(100vw-2rem)] sm:w-auto">
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl border shadow-lg text-xs sm:text-sm font-medium ${bgStyles[toast.type]}`}
        role="alert"
      >
        <div className="mt-0.5">{icons[toast.type]}</div>
        <div className="flex-1 pr-2 leading-relaxed">{toast.message}</div>
        <button
          type="button"
          onClick={onClose}
          className="text-ash hover:text-ink p-0.5 rounded-md cursor-pointer transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
