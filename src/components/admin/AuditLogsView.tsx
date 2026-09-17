'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AuditLogItem } from '@/types/admin';

interface AuditLogsViewProps {
  auditLogs: AuditLogItem[];
  isLoadingLogs: boolean;
}

export function AuditLogsView({ auditLogs, isLoadingLogs }: AuditLogsViewProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5" id="audit">
      <h3 className="text-base font-bold text-slate-900 mb-1">System Audit Logs (`GET /admin/audit-logs`)</h3>
      <p className="text-xs text-slate-500 mb-4">
        Immutable system event log tracking administrative actions and identity operations.
      </p>

      <div className="space-y-3">
        {isLoadingLogs ? (
          <p className="text-xs text-slate-400 p-4 text-center">Loading audit logs...</p>
        ) : auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400 p-4 text-center">No audit logs recorded.</p>
        ) : (
          auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-md">
                  <ShieldAlert className="w-4 h-4 text-emerald-800" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">
                    {log.action} — <span className="font-normal text-slate-600">{log.details}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Performed by: <span className="font-semibold text-slate-600">{log.admin_name}</span> | IP: {log.ip_address}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
