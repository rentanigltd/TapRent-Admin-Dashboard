"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import { AuditLogItem } from "@/types/admin";

interface AuditLogsViewProps {
  auditLogs: AuditLogItem[];
  isLoadingLogs: boolean;
}

function formatLogDetails(details: unknown): string {
  if (!details) return "";
  if (typeof details === "string") return details;
  if (typeof details === "object" && details !== null) {
    const d = details as Record<string, unknown>;
    if (d.new_status !== undefined || d.previous_status !== undefined) {
      const prev = d.previous_status ? `from ${String(d.previous_status)} ` : "";
      const next = d.new_status ? `to ${String(d.new_status)}` : "";
      const reason = d.reason ? ` (Reason: ${String(d.reason)})` : "";
      return `${prev}${next}${reason}`.trim();
    }
    if (d.role !== undefined || d.previous_role !== undefined) {
      const prev = d.previous_role ? `from ${String(d.previous_role)} ` : "";
      const next = d.role ? `to ${String(d.role)}` : "";
      const reason = d.reason ? ` (Reason: ${String(d.reason)})` : "";
      return `${prev}${next}${reason}`.trim();
    }
    try {
      return JSON.stringify(details);
    } catch {
      return String(details);
    }
  }
  return String(details);
}

export function AuditLogsView({ auditLogs, isLoadingLogs }: AuditLogsViewProps) {
  return (
    <div className="tr-card p-5 sm:p-6" id="audit">
      <h3 className="text-base font-semibold text-ink tracking-tight mb-1">System Audit Logs</h3>
      <p className="text-xs text-ash mb-4">
        Immutable system event log tracking administrative actions and identity operations.
      </p>

      <div className="space-y-2.5">
        {isLoadingLogs ? (
          <p className="text-xs text-ash p-6 text-center rounded-xl bg-canvas border border-hairline">
            Loading audit logs...
          </p>
        ) : !auditLogs || auditLogs.length === 0 ? (
          <p className="text-xs text-ash p-6 text-center rounded-xl bg-canvas border border-hairline">
            No audit logs recorded.
          </p>
        ) : (
          auditLogs.map((log) => {
            const formattedDetails = formatLogDetails(log.details);
            return (
              <div
                key={log.id}
                className="p-3.5 bg-canvas rounded-xl border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs transition-colors hover:border-brand/30"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="p-2 bg-brand-pale border border-brand/15 rounded-lg shrink-0">
                    <ShieldAlert className="w-4 h-4 text-brand" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink break-words">
                      {log.action || "Event"}
                      {formattedDetails ? (
                        <span className="font-normal text-slate"> — {formattedDetails}</span>
                      ) : null}
                    </p>
                    <p className="text-[11px] text-ash mt-0.5">
                      Performed by:{" "}
                      <span className="font-medium text-charcoal">
                        {log.admin_name || "System Admin"}
                      </span>
                      {log.ip_address ? (
                        <span className="font-mono"> | IP: {log.ip_address}</span>
                      ) : (
                        ""
                      )}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-ash shrink-0">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
