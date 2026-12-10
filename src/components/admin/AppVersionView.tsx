"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { useAppVersion, useUpdateAppVersion } from "@/hooks/useAdminApi";
import type { AppVersionConfig, UpdateAppVersionPayload } from "@/types/admin";

interface AppVersionViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const VERSION_PATTERN = /^[A-Za-z0-9._+-]{1,50}$/;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

interface FormState {
  current_version: string;
  min_supported_version: string;
  force_update: boolean;
  release_notes: string;
  ios_store_url: string;
  android_store_url: string;
}

function toFormState(config?: AppVersionConfig): FormState {
  return {
    current_version: config?.current_version ?? "",
    min_supported_version: config?.min_supported_version ?? "",
    force_update: Boolean(config?.force_update),
    release_notes: config?.release_notes ?? "",
    ios_store_url: config?.ios_store_url ?? "",
    android_store_url: config?.android_store_url ?? "",
  };
}

export function AppVersionView({ onSuccessToast, onErrorToast }: AppVersionViewProps) {
  const { data, isLoading, isError, error, refetch, isFetching } = useAppVersion();
  const updateMutation = useUpdateAppVersion();

  const serverConfig = data?.data;
  const serverKey = useMemo(
    () => (serverConfig ? JSON.stringify(serverConfig) : ""),
    [serverConfig]
  );

  const [lastSyncedKey, setLastSyncedKey] = useState("");
  const [form, setForm] = useState<FormState>(() => toFormState(serverConfig));
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync local form state whenever fresh server config arrives
  if (serverKey && serverKey !== lastSyncedKey) {
    setLastSyncedKey(serverKey);
    setForm(toFormState(serverConfig));
    setValidationError(null);
  }

  const baseForm = useMemo(() => toFormState(serverConfig), [serverConfig]);

  const dirtyPayload = useMemo<UpdateAppVersionPayload>(() => {
    const patch: UpdateAppVersionPayload = {};
    if (form.current_version.trim() !== baseForm.current_version.trim()) {
      patch.current_version = form.current_version.trim();
    }
    if (form.min_supported_version.trim() !== baseForm.min_supported_version.trim()) {
      patch.min_supported_version = form.min_supported_version.trim();
    }
    if (form.force_update !== baseForm.force_update) {
      patch.force_update = form.force_update;
    }
    if (form.release_notes.trim() !== baseForm.release_notes.trim()) {
      patch.release_notes = form.release_notes.trim();
    }
    if (form.ios_store_url.trim() !== baseForm.ios_store_url.trim()) {
      patch.ios_store_url = form.ios_store_url.trim();
    }
    if (form.android_store_url.trim() !== baseForm.android_store_url.trim()) {
      patch.android_store_url = form.android_store_url.trim();
    }
    return patch;
  }, [form, baseForm]);

  const changedFieldCount = Object.keys(dirtyPayload).length;

  const handleReset = () => {
    setForm(baseForm);
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (changedFieldCount === 0) {
      setValidationError("No changes detected. Modify at least one field before saving.");
      return;
    }

    if (dirtyPayload.current_version !== undefined) {
      if (!VERSION_PATTERN.test(dirtyPayload.current_version)) {
        setValidationError(
          "Current version must be 1–50 characters using only letters, digits, '.', '-', '+', or '_'."
        );
        return;
      }
    }

    if (dirtyPayload.min_supported_version !== undefined) {
      if (!VERSION_PATTERN.test(dirtyPayload.min_supported_version)) {
        setValidationError(
          "Minimum supported version must be 1–50 characters using only letters, digits, '.', '-', '+', or '_'."
        );
        return;
      }
    }

    if (dirtyPayload.ios_store_url && !isValidHttpUrl(dirtyPayload.ios_store_url)) {
      setValidationError("iOS App Store URL must be a valid http:// or https:// link.");
      return;
    }

    if (dirtyPayload.android_store_url && !isValidHttpUrl(dirtyPayload.android_store_url)) {
      setValidationError("Android Play Store URL must be a valid http:// or https:// link.");
      return;
    }

    try {
      const res = await updateMutation.mutateAsync(dirtyPayload);
      onSuccessToast(res.message || "App version configuration updated successfully.");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update app version.";
      onErrorToast(message);
    }
  };

  const formattedUpdatedAt = serverConfig?.updated_at
    ? new Date(serverConfig.updated_at).toLocaleString()
    : "—";

  if (isLoading) {
    return (
      <div className="tr-card p-8 flex items-center justify-center gap-3 text-sm text-ash">
        <Loader2 className="w-4 h-4 animate-spin text-brand" />
        <span>Loading live app version configuration...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="tr-card p-6 border-error/25 bg-error-bg/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-ink">Unable to load App Version config</p>
            <p className="text-xs text-slate mt-1">
              {error instanceof Error ? error.message : "Could not reach GET /app-version."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="tr-btn-secondary inline-flex h-10 items-center gap-2 px-4 text-xs cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Status Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="tr-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ash">
            Published Version
          </p>
          <p className="text-2xl font-bold text-ink mt-1.5 font-mono">
            v{serverConfig?.current_version || "—"}
          </p>
          <p className="text-[11px] text-brand font-medium mt-2">Latest store release</p>
        </div>

        <div className="tr-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ash">
            Min Supported Version
          </p>
          <p className="text-2xl font-bold text-ink mt-1.5 font-mono">
            v{serverConfig?.min_supported_version || "—"}
          </p>
          <p className="text-[11px] text-slate mt-2">Older builds are forced to update</p>
        </div>

        <div className="tr-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ash">
            Update Policy
          </p>
          <div className="mt-2">
            {serverConfig?.force_update ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-pale border border-accent/30 px-3 py-1 text-xs font-semibold text-accent-dark">
                <ShieldAlert className="w-3.5 h-3.5" /> Force Update Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-pale border border-brand/20 px-3 py-1 text-xs font-semibold text-brand">
                <CheckCircle2 className="w-3.5 h-3.5" /> Optional Update
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate mt-2">
            {serverConfig?.force_update
              ? "All outdated clients must update"
              : "Users above min version can defer"}
          </p>
        </div>

        <div className="tr-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ash">
            Last Updated
          </p>
          <p className="text-sm font-semibold text-ink mt-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand shrink-0" />
            <span className="truncate">{formattedUpdatedAt}</span>
          </p>
          <p className="text-[11px] text-ash mt-2 truncate font-mono">
            By: {serverConfig?.updated_by || "System Default"}
          </p>
        </div>
      </div>

      {/* Inline Usage Guide */}
      <div className="rounded-2xl border border-brand/20 bg-brand-pale/50 p-4 text-xs text-charcoal space-y-1.5">
        <p className="font-bold text-brand-dark">How App Version Control Works</p>
        <p className="text-[11px] leading-relaxed text-slate">
          • <strong>Current Version:</strong> Latest build published on Google Play / App Store — older users see an optional &ldquo;Update Available&rdquo; prompt.{' '}
          • <strong>Min Supported Version:</strong> Oldest build still allowed — anyone below this version is blocked until they update.{' '}
          • <strong>Force Update:</strong> When enabled, requires every user below Current Version to update immediately.
        </p>
      </div>

      {/* Main Editor + Mobile Policy Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="tr-card p-5 sm:p-6 xl:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
            <div>
              <h3 className="text-base font-semibold text-ink tracking-tight">
                Release &amp; Store Configuration
              </h3>
              <p className="text-xs text-ash mt-0.5">
                Partial updates supported — only modified fields are sent to{" "}
                <code className="font-mono text-charcoal">PATCH /admin/app-version</code> and logged
                to the audit trail.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="tr-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
              Sync Live
            </button>
          </div>

          {validationError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-error-bg border border-error/25 text-xs font-medium text-error flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Version Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="current-version"
                className="block text-xs font-medium text-charcoal mb-1.5"
              >
                Current Published Version
              </label>
              <input
                id="current-version"
                type="text"
                value={form.current_version}
                onChange={(e) => setForm((prev) => ({ ...prev, current_version: e.target.value }))}
                placeholder="e.g. 1.4.0"
                maxLength={50}
                className="tr-input h-10 w-full px-3.5 text-sm font-mono"
              />
              <p className="text-[11px] text-ash mt-1">
                Latest version live on App Store &amp; Google Play.
              </p>
            </div>

            <div>
              <label
                htmlFor="min-supported-version"
                className="block text-xs font-medium text-charcoal mb-1.5"
              >
                Minimum Supported Version
              </label>
              <input
                id="min-supported-version"
                type="text"
                value={form.min_supported_version}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, min_supported_version: e.target.value }))
                }
                placeholder="e.g. 1.2.0"
                maxLength={50}
                className="tr-input h-10 w-full px-3.5 text-sm font-mono"
              />
              <p className="text-[11px] text-ash mt-1">
                Clients below this version are always forced to update.
              </p>
            </div>
          </div>

          {/* Force Update Toggle */}
          <div className="p-4 rounded-xl bg-canvas border border-hairline flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">Force Update for Older Clients</p>
              <p className="text-xs text-slate mt-0.5">
                When enabled, any mobile user below <span className="font-mono">v{form.current_version || "—"}</span>{" "}
                sees a non-dismissible update modal until they update.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.force_update}
              aria-label="Toggle force update"
              onClick={() => setForm((prev) => ({ ...prev, force_update: !prev.force_update }))}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                form.force_update ? "bg-brand" : "bg-input-border"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  form.force_update ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Release Notes */}
          <div>
            <label
              htmlFor="release-notes"
              className="block text-xs font-medium text-charcoal mb-1.5"
            >
              Release Notes
            </label>
            <textarea
              id="release-notes"
              rows={4}
              value={form.release_notes}
              onChange={(e) => setForm((prev) => ({ ...prev, release_notes: e.target.value }))}
              placeholder="Summarize bug fixes, security improvements, and new features..."
              className="tr-input w-full p-3.5 text-sm leading-relaxed resize-y"
            />
          </div>

          {/* Store URLs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="ios-store-url" className="text-xs font-medium text-charcoal">
                  iOS App Store URL
                </label>
                {form.ios_store_url && isValidHttpUrl(form.ios_store_url) && (
                  <a
                    href={form.ios_store_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-dark"
                  >
                    Test <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                id="ios-store-url"
                type="url"
                value={form.ios_store_url}
                onChange={(e) => setForm((prev) => ({ ...prev, ios_store_url: e.target.value }))}
                placeholder="https://apps.apple.com/app/id..."
                className="tr-input h-10 w-full px-3.5 text-xs sm:text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="android-store-url" className="text-xs font-medium text-charcoal">
                  Android Play Store URL
                </label>
                {form.android_store_url && isValidHttpUrl(form.android_store_url) && (
                  <a
                    href={form.android_store_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-dark"
                  >
                    Test <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <input
                id="android-store-url"
                type="url"
                value={form.android_store_url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, android_store_url: e.target.value }))
                }
                placeholder="https://play.google.com/store/apps/details?id=com.renta.mobileapp"
                className="tr-input h-10 w-full px-3.5 text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ash">
              {changedFieldCount > 0
                ? `${changedFieldCount} unsaved ${changedFieldCount === 1 ? "change" : "changes"}`
                : "Up to date with live server config"}
            </span>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                disabled={changedFieldCount === 0 || updateMutation.isPending}
                className="tr-btn-secondary inline-flex h-10 items-center gap-1.5 px-4 text-xs cursor-pointer disabled:opacity-40"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>

              <button
                type="submit"
                disabled={changedFieldCount === 0 || updateMutation.isPending}
                className="tr-btn-primary inline-flex h-10 items-center gap-2 px-5 text-xs cursor-pointer disabled:opacity-50"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" /> Publish Version Config
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Live Mobile Modal Preview */}
        <aside className="tr-card p-5 sm:p-6 xl:col-span-4 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-pale border border-brand/15 text-brand">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-ink">Mobile Prompt Preview</h4>
              <p className="text-[11px] text-ash">How outdated clients see this config</p>
            </div>
          </div>

          <div className="rounded-2xl border border-hairline bg-canvas p-5 text-center space-y-3">
            <div
              className={`w-11 h-11 rounded-xl mx-auto flex items-center justify-center border ${
                form.force_update
                  ? "bg-accent-pale border-accent/30 text-accent-dark"
                  : "bg-brand-pale border-brand/20 text-brand"
              }`}
            >
              {form.force_update ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <Smartphone className="w-5 h-5" />
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">
                {form.force_update ? "Update Required" : "New Update Available"}
              </p>
              <p className="text-xs text-slate mt-1 leading-relaxed">
                {form.force_update
                  ? `Older builds must update to v${form.current_version || "1.0.0"} to continue.`
                  : `Version v${form.current_version || "1.0.0"} is available with improvements.`}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-brand-pale border border-brand/15 px-3 py-1 text-[11px] font-mono">
              <span className="text-slate">v{form.min_supported_version || "1.0.0"}</span>
              <span className="text-brand">&rarr;</span>
              <span className="font-semibold text-brand">v{form.current_version || "1.0.0"}</span>
            </div>

            {form.release_notes.trim() && (
              <div className="text-left rounded-xl bg-card border border-hairline p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ash mb-1">
                  What&apos;s New
                </p>
                <p className="text-xs text-charcoal leading-relaxed line-clamp-4">
                  {form.release_notes.trim()}
                </p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              {!form.force_update && (
                <div className="flex-1 h-9 rounded-xl border border-input-border bg-card flex items-center justify-center text-xs font-medium text-ink">
                  Later
                </div>
              )}
              <div className="flex-1 h-9 rounded-xl bg-brand flex items-center justify-center text-xs font-semibold text-white">
                {form.force_update ? "Update Now" : "Update"}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-ash leading-relaxed">
            Every update records an <code className="font-mono text-charcoal">app_version.updated</code>{" "}
            entry in System Audit Logs.
          </p>
        </aside>
      </div>
    </div>
  );
}

