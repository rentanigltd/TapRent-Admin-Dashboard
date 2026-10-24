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
    // Common case: status transitions
    if (d.new_status !== undefined || d.previous_status !== undefined) {
      const prev = d.previous_status ? `from ${String(d.previous_status)} ` : "";
      const next = d.new_status ? `to ${String(d.new_status)}` : "";
      const reason = d.reason ? ` (Reason: ${String(d.reason)})` : "";
      return `${prev}${next}${reason}`.trim();
    }
    // Common case: role transitions
    if (d.role !== undefined || d.previous_role !== undefined) {
      const prev = d.previous_role ? `from ${String(d.previous_role)} ` : "";
      const next = d.role ? `to ${String(d.role)}` : "";
      const reason = d.reason ? ` (Reason: ${String(d.reason)})` : "";
      return `${prev}${next}${reason}`.trim();
    }
    // Fallback: readable JSON string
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5" id="audit">
      <h3 className="text-base font-bold text-slate-900 mb-1">System Audit Logs</h3>
      <p className="text-xs text-slate-500 mb-4">
        Immutable system event log tracking administrative actions and identity operations.
      </p>

      <div className="space-y-3">
        {isLoadingLogs ? (
          <p className="text-xs text-slate-400 p-4 text-center">Loading audit logs...</p>
        ) : !auditLogs || auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400 p-4 text-center">No audit logs recorded.</p>
        ) : (
          auditLogs.map((log) => {
            const formattedDetails = formatLogDetails(log.details);
            return (
              <div
                key={log.id}
                className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 rounded-md shrink-0">
                    <ShieldAlert className="w-4 h-4 text-emerald-800" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {log.action || "Event"}
                      {formattedDetails ? (
                        <span className="font-normal text-slate-600"> — {formattedDetails}</span>
                      ) : null}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Performed by: <span className="font-semibold text-slate-600">{log.admin_name || "System Admin"}</span>
                      {log.ip_address ? ` | IP: ${log.ip_address}` : ""}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-400 shrink-0">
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
