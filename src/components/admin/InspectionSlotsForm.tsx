'use client';

import React from 'react';
import { Calendar, Loader2, Plus } from 'lucide-react';

interface InspectionSlotsFormProps {
  propertyId: string;
  setPropertyId: (val: string) => void;
  slotDate: string;
  setSlotDate: (val: string) => void;
  slotEndDate: string;
  setSlotEndDate: (val: string) => void;
  excludeWeekends: boolean;
  setExcludeWeekends: (val: boolean) => void;
  startTime: string;
  setStartTime: (val: string) => void;
  endTime: string;
  setEndTime: (val: string) => void;
  slotDuration: number;
  setSlotDuration: (val: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export function InspectionSlotsForm({
  propertyId,
  setPropertyId,
  slotDate,
  setSlotDate,
  slotEndDate,
  setSlotEndDate,
  excludeWeekends,
  setExcludeWeekends,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  slotDuration,
  setSlotDuration,
  onSubmit,
  isPending,
}: InspectionSlotsFormProps) {
  return (
    <div className="bg-card rounded-xl border border-hairline p-6 shadow-2xs max-w-2xl">
      <div className="flex items-center gap-2.5 mb-1">
        <div className="w-8 h-8 rounded-lg bg-brand-pale text-brand-dark flex items-center justify-center">
          <Calendar className="w-4 h-4" />
        </div>
        <h3 className="text-base font-bold text-ink">Create Inspection Slots Batch</h3>
      </div>
      <p className="text-xs text-ash mb-6">
        Bulk generate open inspection time slots for a property across a date range.
      </p>

      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-charcoal mb-1">
            Property UUID <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            placeholder="Paste property UUID (e.g. 01a0ac8d-5d6d-7762-...)"
            required
            className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-mono text-xs text-charcoal focus:outline-none focus:border-brand focus:bg-card"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-charcoal mb-1">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={slotDate}
              onChange={(e) => {
                setSlotDate(e.target.value);
                if (!slotEndDate || slotEndDate < e.target.value) {
                  setSlotEndDate(e.target.value);
                }
              }}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
          <div>
            <label className="block font-semibold text-charcoal mb-1">
              End Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={slotEndDate}
              min={slotDate || undefined}
              onChange={(e) => setSlotEndDate(e.target.value)}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-charcoal mb-1">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
          <div>
            <label className="block font-semibold text-charcoal mb-1">End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
          <div>
            <label className="block font-semibold text-charcoal mb-1">Duration (Minutes)</label>
            <input
              type="number"
              min={15}
              max={240}
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value))}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 p-3 rounded-lg bg-canvas border border-hairline cursor-pointer">
          <input
            type="checkbox"
            checked={excludeWeekends}
            onChange={(e) => setExcludeWeekends(e.target.checked)}
            className="w-4 h-4 accent-brand rounded"
          />
          <span className="font-medium text-charcoal">
            Exclude weekends (Saturday &amp; Sunday)
          </span>
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 bg-brand-dark text-white font-semibold rounded-lg hover:bg-[#0A2A1A] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {isPending ? 'Generating Slots...' : 'Generate Inspection Slots'}
        </button>
      </form>
    </div>
  );
}
