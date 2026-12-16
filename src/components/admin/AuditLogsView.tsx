"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Clock,
  Code2,
  FileCheck,
  Globe,
  Scale,
  Search,
  ShieldAlert,
  User,
  UserCog,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import { AuditLogItem } from "@/types/admin";

interface AuditLogsViewProps {
  auditLogs: AuditLogItem[];
  isLoadingLogs: boolean;
}

type AuditCategory = "all" | "finance" | "staff" | "user" | "other";

function parseDetails(details: unknown): Record<string, unknown> | string | null {
  if (!details) return null;
  if (typeof details === "object" && !Array.isArray(details)) {
    return details as Record<string, unknown>;
  }
  if (typeof details === "string") {
    const trimmed = details.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }
  return String(details);
}

function formatActionTitle(action?: string): string {
  if (!action) return "System Event";
  return action
    .replace(/[._-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatKeyLabel(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValueLabel(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function getCategoryMeta(action?: string) {
  const normalized = (action || "").toLowerCase();

  if (normalized.startsWith("finance") || normalized.includes("transaction") || normalized.includes("wallet")) {
    return {
      key: "finance" as const,
      label: "Finance",
      Icon: Wallet,
      iconBox: "bg-accent-pale border-accent/25 text-accent-dark",
      badge: "bg-accent-pale text-accent-dark border-accent/25",
    };
  }
  if (normalized.startsWith("staff")) {
    return {
      key: "staff" as const,
      label: "Staff",
      Icon: UserPlus,
      iconBox: "bg-brand-pale border-brand/20 text-brand",
      badge: "bg-brand-pale text-brand border-brand/20",
    };
  }
  if (normalized.startsWith("user")) {
    return {
      key: "user" as const,
      label: "Identity",
      Icon: UserCog,
      iconBox: "bg-subtle border-hairline text-brand-dark",
      badge: "bg-subtle text-charcoal border-hairline",
    };
  }
  if (normalized.startsWith("kyc")) {
    return {
      key: "other" as const,
      label: "KYC",
      Icon: FileCheck,
      iconBox: "bg-brand-pale border-brand/20 text-brand",
      badge: "bg-brand-pale text-brand border-brand/20",
    };
  }
  if (normalized.startsWith("legal")) {
    return {
      key: "other" as const,
      label: "Legal",
      Icon: Scale,
      iconBox: "bg-subtle border-hairline text-charcoal",
      badge: "bg-subtle text-charcoal border-hairline",
    };
  }

  return {
    key: "other" as const,
    label: "System",
    Icon: ShieldAlert,
    iconBox: "bg-brand-pale border-brand/20 text-brand",
    badge: "bg-subtle text-slate border-hairline",
  };
}

function formatTimestamp(raw?: string): { date: string; time: string } | null {
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    date: parsed.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: parsed.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function AuditLogsView({ auditLogs, isLoadingLogs }: AuditLogsViewProps) {
  const [category, setCategory] = useState<AuditCategory>("all");
  const [search, setSearch] = useState("");
  const [expandedRawId, setExpandedRawId] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (auditLogs || []).filter((log) => {
      const meta = getCategoryMeta(log.action);
      if (category !== "all" && meta.key !== category) return false;
      if (!q) return true;
      const detailsText =
        typeof log.details === "string"
          ? log.details
          : log.details
            ? JSON.stringify(log.details)
            : "";
      const haystack = `${log.action || ""} ${log.admin_name || ""} ${log.ip_address || ""} ${detailsText}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [auditLogs, category, search]);

  const categoryTabs: { id: AuditCategory; label: string }[] = [
    { id: "all", label: "All Events" },
    { id: "finance", label: "Finance" },
    { id: "staff", label: "Staff" },
    { id: "user", label: "Identity" },
    { id: "other", label: "Other" },
  ];

  return (
    <section className="tr-card overflow-hidden" id="audit" aria-labelledby="audit-logs-heading">
      {/* Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-hairline flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 id="audit-logs-heading" className="text-base font-semibold text-ink tracking-tight">
                System Audit Logs
              </h3>
              <span className="inline-flex items-center rounded-full bg-brand-pale border border-brand/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                {filteredLogs.length} {filteredLogs.length === 1 ? "event" : "events"}
              </span>
            </div>
            <p className="text-xs text-ash mt-1">
              Immutable security ledger tracking administrative, financial, and identity actions.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-ash absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter action, actor, IP..."
              aria-label="Filter audit logs"
              className="tr-input h-9 w-full text-xs pl-8.5 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear audit filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ash hover:text-ink p-0.5 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryTabs.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-brand text-white shadow-xs"
                    : "bg-canvas text-slate border border-hairline hover:bg-subtle hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Log Stream */}
      {isLoadingLogs ? (
        <div className="divide-y divide-hairline">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 sm:px-6 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-muted animate-pulse shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-48 rounded bg-muted animate-pulse" />
                <div className="flex gap-2">
                  <div className="h-6 w-28 rounded-lg bg-muted animate-pulse" />
                  <div className="h-6 w-32 rounded-lg bg-muted animate-pulse" />
                </div>
                <div className="h-3 w-40 rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="p-10 text-center">
          <div className="w-11 h-11 rounded-2xl bg-brand-pale border border-brand/15 text-brand flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-ink">No audit logs found</p>
          <p className="text-xs text-ash mt-1">
            {search || category !== "all"
              ? "Try adjusting your search or category filter."
              : "Administrative events will appear here once recorded."}
          </p>
          {(search || category !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
              className="tr-btn-secondary mt-4 px-3.5 py-2 text-xs cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-hairline">
          {filteredLogs.map((log) => {
            const meta = getCategoryMeta(log.action);
            const Icon = meta.Icon;
            const parsed = parseDetails(log.details);
            const isObjectDetails = parsed !== null && typeof parsed === "object";
            const ts = formatTimestamp(log.timestamp || log.created_at);
            const isRawOpen = expandedRawId === log.id;

            // Extract transition & reason if present
            const transition = isObjectDetails
              ? parsed.new_status !== undefined || parsed.previous_status !== undefined
                ? {
                    from: parsed.previous_status ? String(parsed.previous_status) : null,
                    to: parsed.new_status ? String(parsed.new_status) : null,
                  }
                : parsed.role !== undefined || parsed.previous_role !== undefined
                  ? {
                      from: parsed.previous_role ? String(parsed.previous_role) : null,
                      to: parsed.role ? String(parsed.role) : null,
                    }
                  : null
              : null;

            const reason =
              isObjectDetails && parsed.reason ? String(parsed.reason) : null;

            const extraEntries = isObjectDetails
              ? Object.entries(parsed).filter(
                  ([key, val]) =>
                    val !== undefined &&
                    val !== null &&
                    val !== "" &&
                    ![
                      "previous_status",
                      "new_status",
                      "previous_role",
                      "role",
                      "reason",
                    ].includes(key)
                )
              : [];

            return (
              <div
                key={log.id}
                className="p-4 sm:px-6 sm:py-4.5 hover:bg-canvas/70 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Left: Icon + Main Content */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${meta.iconBox}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      {/* Title & Badges Row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-ink leading-snug">
                          {formatActionTitle(log.action)}
                        </h4>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        {log.action && (
                          <code className="text-[11px] font-mono text-ash bg-subtle px-2 py-0.5 rounded-md border border-hairline">
                            {log.action}
                          </code>
                        )}
                      </div>

                      {/* Transition Pill + Reason */}
                      {(transition || reason) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {transition && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-pale border border-brand/20 px-2.5 py-1 font-medium text-brand-dark">
                              {transition.from && (
                                <span className="text-slate">{transition.from.replace(/_/g, " ")}</span>
                              )}
                              {transition.from && transition.to && (
                                <ArrowRight className="w-3 h-3 text-brand" />
                              )}
                              {transition.to && (
                                <span className="font-semibold text-brand-dark">
                                  {transition.to.replace(/_/g, " ")}
                                </span>
                              )}
                            </span>
                          )}
                          {reason && (
                            <span className="text-slate">
                              <span className="text-ash">Reason:</span> {reason}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Structured Key-Value Metadata Chips */}
                      {extraEntries.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {extraEntries.map(([key, val]) => {
                            const isMono =
                              key.includes("ref") ||
                              key.includes("id") ||
                              key.includes("code");
                            const isBoolFalse = val === false;
                            const isBoolTrue = val === true;
                            const valTone = isBoolTrue
                              ? "text-brand font-semibold"
                              : isBoolFalse
                                ? "text-error font-semibold"
                                : "text-ink font-medium";

                            return (
                              <span
                                key={key}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-canvas border border-hairline px-2.5 py-1 text-[11px]"
                              >
                                <span className="text-ash">{formatKeyLabel(key)}:</span>
                                <span className={`${valTone} ${isMono ? "font-mono" : ""}`}>
                                  {formatValueLabel(val)}
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Plain String Details Fallback */}
                      {typeof parsed === "string" && (
                        <p className="text-xs text-slate leading-relaxed break-words">
                          {parsed}
                        </p>
                      )}

                      {/* Actor, IP & Raw JSON Toggle */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-ash">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3 h-3 text-silver" />
                          <span>
                            By{" "}
                            <span className="font-medium text-charcoal">
                              {log.admin_name || "System Admin"}
                            </span>
                          </span>
                        </span>

                        {log.ip_address && (
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Globe className="w-3 h-3 text-silver" />
                            <span>{log.ip_address}</span>
                          </span>
                        )}

                        {isObjectDetails && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedRawId(isRawOpen ? null : log.id)
                            }
                            className="inline-flex items-center gap-1 text-brand hover:text-brand-dark font-medium cursor-pointer"
                          >
                            <Code2 className="w-3 h-3" />
                            <span>{isRawOpen ? "Hide details" : "Full details"}</span>
                          </button>
                        )}
                      </div>

                      {/* Expandable Structured Details Grid */}
                      {isRawOpen && isObjectDetails && (
                        <div className="mt-2 p-3 rounded-xl bg-canvas border border-hairline grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          {Object.entries(parsed).map(([k, v]) => (
                            <div
                              key={k}
                              className="px-2.5 py-2 rounded-lg bg-card border border-hairline/70"
                            >
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-ash">
                                {k.replace(/_/g, " ")}
                              </p>
                              <p className="text-ink font-medium break-words mt-0.5">
                                {Array.isArray(v)
                                  ? v.join(", ")
                                  : typeof v === "boolean"
                                    ? v
                                      ? "Yes"
                                      : "No"
                                    : v === null || v === undefined
                                      ? "—"
                                      : String(v)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Timestamp */}
                  <div className="sm:text-right shrink-0 pl-12 sm:pl-0">
                    {ts ? (
                      <div className="inline-flex sm:flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-medium text-charcoal">
                          <Clock className="w-3 h-3 text-silver sm:hidden" />
                          {ts.date}
                        </span>
                        <span className="text-ash font-mono">{ts.time}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-silver">—</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
