"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save, SlidersHorizontal, Trash2, X } from "lucide-react";

type RuleValueType = "number" | "boolean" | "string" | "list";

interface RuleEntry {
  key: string;
  type: RuleValueType;
  value: string | number | boolean | string[];
}

interface FreemiumRulesEditorProps {
  serviceName: string;
  serviceCode: string;
  initialRules: Record<string, unknown>;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (rules: Record<string, unknown>) => Promise<void> | void;
}

const KNOWN_LABELS: Record<string, { label: string; prefix?: string; suffix?: string; hint?: string }> = {
  max_cap_ngn: { label: "Maximum Fee Cap", prefix: "₦", hint: "Upper cap charged per transaction" },
  min_fee_ngn: { label: "Minimum Fee", prefix: "₦", hint: "Lowest fee allowed per transaction" },
  platform_percentage: { label: "Platform Percentage", suffix: "%", hint: "Commission percentage applied" },
  included_services: { label: "Included Services", hint: "Services unlocked under this bundle" },
  max_free_listings: { label: "Max Free Listings", hint: "Free listings allowed before paywall" },
  max_free_alerts: { label: "Max Free Alerts", hint: "Free match alerts allowed per user" },
  trial_days: { label: "Free Trial Duration", suffix: "days" },
  max_active_boosts: { label: "Max Active Boosts" },
};

function formatRuleLabel(key: string): { label: string; prefix?: string; suffix?: string; hint?: string } {
  if (KNOWN_LABELS[key]) return KNOWN_LABELS[key];
  const lower = key.toLowerCase();
  const label = key
    .replace(/_ngn$/i, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const prefix = lower.endsWith("_ngn") || lower.includes("amount") || lower.includes("price") ? "₦" : undefined;
  const suffix = lower.includes("percent") ? "%" : lower.endsWith("_days") ? "days" : undefined;
  return { label, prefix, suffix };
}

function toRuleEntries(rules: Record<string, unknown>): RuleEntry[] {
  return Object.entries(rules || {}).map(([key, val]) => {
    if (typeof val === "boolean") {
      return { key, type: "boolean", value: val };
    }
    if (typeof val === "number") {
      return { key, type: "number", value: val };
    }
    if (Array.isArray(val)) {
      return { key, type: "list", value: val.map((item) => String(item)) };
    }
    if (val && typeof val === "object") {
      return { key, type: "string", value: Object.entries(val as Record<string, unknown>).map(([k, v]) => `${k}: ${String(v)}`).join(", ") };
    }
    return { key, type: "string", value: val === null || val === undefined ? "" : String(val) };
  });
}

function entriesToPayload(entries: RuleEntry[]): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const entry of entries) {
    const cleanKey = entry.key.trim();
    if (!cleanKey) continue;
    if (entry.type === "number") {
      const parsed = Number(entry.value);
      result[cleanKey] = Number.isNaN(parsed) ? 0 : parsed;
    } else if (entry.type === "boolean") {
      result[cleanKey] = Boolean(entry.value);
    } else if (entry.type === "list") {
      result[cleanKey] = Array.isArray(entry.value)
        ? entry.value.map((s) => s.trim()).filter(Boolean)
        : [];
    } else {
      result[cleanKey] = String(entry.value ?? "");
    }
  }
  return result;
}

export function FreemiumRulesEditor({
  serviceName,
  serviceCode,
  initialRules,
  isSaving,
  onCancel,
  onSave,
}: FreemiumRulesEditorProps) {
  const [entries, setEntries] = useState<RuleEntry[]>(() => toRuleEntries(initialRules));
  const [listDrafts, setListDrafts] = useState<Record<string, string>>({});
  const [showAddRow, setShowAddRow] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newType, setNewType] = useState<RuleValueType>("number");
  const [newValue, setNewValue] = useState("");

  const updateEntryValue = (key: string, nextVal: RuleEntry["value"]) => {
    setEntries((prev) =>
      prev.map((item) => (item.key === key ? { ...item, value: nextVal } : item))
    );
  };

  const removeEntry = (key: string) => {
    setEntries((prev) => prev.filter((item) => item.key !== key));
  };

  const handleAddListItem = (key: string) => {
    const draft = (listDrafts[key] || "").trim();
    if (!draft) return;
    setEntries((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const current = Array.isArray(item.value) ? item.value : [];
        if (current.includes(draft)) return item;
        return { ...item, value: [...current, draft] };
      })
    );
    setListDrafts((prev) => ({ ...prev, [key]: "" }));
  };

  const handleRemoveListItem = (key: string, target: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.key !== key || !Array.isArray(item.value)) return item;
        return { ...item, value: item.value.filter((v) => v !== target) };
      })
    );
  };

  const handleAddRule = () => {
    const normalizedKey = newKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    if (!normalizedKey) return;
    if (entries.some((e) => e.key === normalizedKey)) return;

    let initialValue: RuleEntry["value"] = "";
    if (newType === "number") initialValue = Number(newValue) || 0;
    else if (newType === "boolean") initialValue = true;
    else if (newType === "list") {
      initialValue = newValue
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else initialValue = newValue.trim();

    setEntries((prev) => [...prev, { key: normalizedKey, type: newType, value: initialValue }]);
    setNewKey("");
    setNewValue("");
    setShowAddRow(false);
  };

  return (
    <div className="p-5 bg-canvas border border-hairline rounded-2xl space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="font-bold text-ink text-xs">
              Freemium &amp; Limit Configuration — {serviceName}
            </p>
            <p className="text-[11px] text-ash">
              Configure numeric caps, toggles, and included features for{" "}
              <span className="font-mono text-charcoal">{serviceCode}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddRow((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand/30 bg-brand-pale/60 text-brand-dark font-semibold text-[11px] hover:bg-brand-pale cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Rule
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-hairline bg-card text-center text-ash text-[11px]">
          No freemium rules configured for this service yet. Click &ldquo;Add Rule&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {entries.map((entry) => {
            const meta = formatRuleLabel(entry.key);
            return (
              <div
                key={entry.key}
                className="p-3.5 rounded-xl bg-card border border-hairline space-y-2 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <label className="font-semibold text-ink text-xs block">
                      {meta.label}
                    </label>
                    {meta.hint && (
                      <p className="text-[10px] text-ash mt-0.5">{meta.hint}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.key)}
                    title={`Remove ${meta.label}`}
                    className="p-1 rounded-md text-silver hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {entry.type === "boolean" && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate">
                      {entry.value ? "Enabled" : "Disabled"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(entry.value)}
                      onClick={() => updateEntryValue(entry.key, !entry.value)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        entry.value ? "bg-brand" : "bg-hairline"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          entry.value ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                )}

                {entry.type === "number" && (
                  <div className="flex items-center rounded-lg border border-hairline bg-canvas focus-within:border-brand overflow-hidden">
                    {meta.prefix && (
                      <span className="px-2.5 py-2 text-xs font-bold text-slate bg-subtle border-r border-hairline">
                        {meta.prefix}
                      </span>
                    )}
                    <input
                      type="number"
                      step="any"
                      value={String(entry.value)}
                      onChange={(e) => updateEntryValue(entry.key, e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold text-ink bg-transparent focus:outline-none"
                    />
                    {meta.suffix && (
                      <span className="px-2.5 py-2 text-[11px] font-semibold text-slate bg-subtle border-l border-hairline">
                        {meta.suffix}
                      </span>
                    )}
                  </div>
                )}

                {entry.type === "string" && (
                  <input
                    type="text"
                    value={String(entry.value)}
                    onChange={(e) => updateEntryValue(entry.key, e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-hairline bg-canvas text-xs text-ink focus:outline-none focus:border-brand"
                  />
                )}

                {entry.type === "list" && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(entry.value) ? entry.value : []).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-pale text-brand-dark text-[11px] font-semibold"
                        >
                          {tag.replace(/_/g, " ")}
                          <button
                            type="button"
                            onClick={() => handleRemoveListItem(entry.key, tag)}
                            className="hover:text-red-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={listDrafts[entry.key] || ""}
                        onChange={(e) =>
                          setListDrafts((prev) => ({ ...prev, [entry.key]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddListItem(entry.key);
                          }
                        }}
                        placeholder="Add item..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-hairline bg-canvas text-xs focus:outline-none focus:border-brand"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddListItem(entry.key)}
                        className="px-2.5 py-1.5 rounded-lg bg-brand/10 text-brand-dark font-semibold text-[11px] hover:bg-brand/20 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showAddRow && (
        <div className="p-3.5 rounded-xl bg-card border border-brand/30 space-y-2.5">
          <p className="font-semibold text-ink text-[11px]">Add New Rule</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="Rule name (e.g. Max Free Alerts)"
              className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-xs focus:outline-none focus:border-brand"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as RuleValueType)}
              className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-xs font-medium cursor-pointer"
            >
              <option value="number">Number</option>
              <option value="boolean">Toggle (On / Off)</option>
              <option value="string">Text</option>
              <option value="list">List of Items</option>
            </select>
            {newType !== "boolean" ? (
              <input
                type={newType === "number" ? "number" : "text"}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder={newType === "list" ? "item1, item2" : "Value"}
                className="px-3 py-2 rounded-lg border border-hairline bg-canvas text-xs focus:outline-none focus:border-brand"
              />
            ) : (
              <div className="px-3 py-2 rounded-lg bg-subtle text-slate text-[11px] flex items-center">
                Defaults to Enabled
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddRow(false)}
              className="px-3 py-1.5 rounded-lg border border-hairline bg-card text-slate font-semibold text-[11px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddRule}
              className="px-3 py-1.5 rounded-lg bg-brand text-white font-semibold text-[11px] hover:bg-brand-dark cursor-pointer"
            >
              Add Rule
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2 border-t border-hairline">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-2 rounded-lg border border-hairline bg-card text-slate font-semibold hover:bg-subtle cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={() => void onSave(entriesToPayload(entries))}
          className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span>Save Rules</span>
        </button>
      </div>
    </div>
  );
}

