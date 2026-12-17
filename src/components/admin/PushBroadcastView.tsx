"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2, Loader2, Send } from "lucide-react";
import { useSendPushBatch } from "@/hooks/useAdminApi";

interface PushBroadcastViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

const TARGET_ROLE_OPTIONS = ["tenant", "landlord", "agent", "service_provider"];

export function PushBroadcastView({ onSuccessToast, onErrorToast }: PushBroadcastViewProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState<"all" | "roles" | "users">("all");
  const [selectedRoles, setSelectedRoles] = useState<string[]>(["tenant"]);
  const [userIdsCsv, setUserIdsCsv] = useState("");
  const [priority, setPriority] = useState<"default" | "normal" | "high">("high");
  const [saveInApp, setSaveInApp] = useState(true);
  const [deepLink, setDeepLink] = useState("");
  const [lastSummary, setLastSummary] = useState<string | null>(null);

  const pushMutation = useSendPushBatch();

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLastSummary(null);

    if (!title.trim() || !message.trim()) {
      onErrorToast("Title and message are required.");
      return;
    }

    if (targetType === "roles" && selectedRoles.length === 0) {
      onErrorToast("Select at least one target role.");
      return;
    }

    const userIds = userIdsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (targetType === "users" && userIds.length === 0) {
      onErrorToast("Provide at least one target user ID.");
      return;
    }

    try {
      const res = await pushMutation.mutateAsync({
        title: title.trim(),
        message: message.trim(),
        target_type: targetType,
        ...(targetType === "roles" ? { target_roles: selectedRoles } : {}),
        ...(targetType === "users" ? { target_user_ids: userIds } : {}),
        sound: "default",
        priority,
        save_in_app: saveInApp,
        ...(deepLink.trim() ? { data: { deep_link: deepLink.trim() } } : {}),
      });
      const baseMsg = res.message || "Batch push notification dispatched successfully.";
      const d = res.data;
      const metrics: string[] = [];
      if (typeof d?.total_recipients === "number") metrics.push(`${d.total_recipients} recipients`);
      if (typeof d?.successful_dispatches === "number") metrics.push(`${d.successful_dispatches} sent`);
      if (typeof d?.failed_dispatches === "number" && d.failed_dispatches > 0) {
        metrics.push(`${d.failed_dispatches} failed`);
      }
      if (typeof d?.in_app_records_created === "number") {
        metrics.push(`${d.in_app_records_created} in-app`);
      }
      const summary = metrics.length > 0 ? `${baseMsg} (${metrics.join(" · ")})` : baseMsg;
      setLastSummary(summary);
      onSuccessToast(summary);
      setTitle("");
      setMessage("");
      setDeepLink("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to dispatch push notification.");
    }
  };

  return (
    <div className="max-w-2xl bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
      <div className="px-6 py-5 border-b border-hairline flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-dark/10 flex items-center justify-center">
          <Bell className="w-5 h-5 text-brand-dark" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-ink">Batch Push Notification Broadcaster</h3>
          <p className="text-xs text-ash">
            Deliver targeted push &amp; in-app announcements via /admin/notifications/push-batch
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
        {lastSummary && (
          <div className="p-3.5 rounded-xl bg-brand-pale border border-brand/25 text-brand-dark flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{lastSummary}</span>
          </div>
        )}

        <div>
          <label className="block font-semibold text-charcoal mb-1">Notification Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. New Verified Listings Available!"
            required
            className="w-full bg-canvas border border-hairline rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>

        <div>
          <label className="block font-semibold text-charcoal mb-1">Message Body *</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Write the announcement message..."
            required
            className="w-full bg-canvas border border-hairline rounded-lg p-3 focus:outline-none focus:border-[#1A5C3A] resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-charcoal mb-1">Audience Target</label>
            <select
              value={targetType}
              onChange={(e) => setTargetType(e.target.value as "all" | "roles" | "users")}
              className="w-full bg-canvas border border-hairline rounded-lg px-3 py-2.5 font-medium"
            >
              <option value="all">All Registered Users</option>
              <option value="roles">Specific User Roles</option>
              <option value="users">Specific User IDs</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1">Delivery Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "default" | "normal" | "high")}
              className="w-full bg-canvas border border-hairline rounded-lg px-3 py-2.5 font-medium"
            >
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="default">Default</option>
            </select>
          </div>
        </div>

        {targetType === "roles" && (
          <div>
            <label className="block font-semibold text-charcoal mb-1.5">Select Target Roles</label>
            <div className="flex flex-wrap gap-2">
              {TARGET_ROLE_OPTIONS.map((r) => {
                const active = selectedRoles.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRole(r)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase cursor-pointer ${
                      active
                        ? "bg-brand-dark text-white border-[#0F3D26]"
                        : "bg-canvas text-charcoal border-hairline"
                    }`}
                  >
                    {r.replace("_", " ")}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {targetType === "users" && (
          <div>
            <label className="block font-semibold text-charcoal mb-1">
              Target User IDs (comma-separated)
            </label>
            <input
              type="text"
              value={userIdsCsv}
              onChange={(e) => setUserIdsCsv(e.target.value)}
              placeholder="usr_123, usr_456"
              className="w-full bg-canvas border border-hairline rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
            />
          </div>
        )}

        <div>
          <label className="block font-semibold text-charcoal mb-1">
            Optional Deep Link (e.g. rentamobileapp://listings)
          </label>
          <input
            type="text"
            value={deepLink}
            onChange={(e) => setDeepLink(e.target.value)}
            placeholder="rentamobileapp://listings"
            className="w-full bg-canvas border border-hairline rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#1A5C3A]"
          />
        </div>

        <label className="inline-flex items-center gap-2 font-semibold text-charcoal cursor-pointer">
          <input
            type="checkbox"
            checked={saveInApp}
            onChange={(e) => setSaveInApp(e.target.checked)}
            className="accent-[#0F3D26]"
          />
          Save to users&apos; in-app notification centre
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={pushMutation.isPending}
            className="px-5 py-2.5 bg-brand hover:bg-brand-dark text-white font-bold rounded-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {pushMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Send Push Broadcast</span>
          </button>
        </div>
      </form>
    </div>
  );
}
