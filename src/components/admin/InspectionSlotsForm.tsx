'use client';

import React from 'react';
import { Plus } from 'lucide-react';

interface InspectionSlotsFormProps {
  propertyId: string;
  setPropertyId: (val: string) => void;
  slotDate: string;
  setSlotDate: (val: string) => void;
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
      <h3 className="text-base font-bold text-ink mb-1">Create Inspection Slots Batch</h3>
      <p className="text-xs text-ash mb-6">
        Bulk generate open inspection time slots for property viewings.
      </p>

      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-charcoal mb-1">Property ID</label>
          <input
            type="text"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            required
            className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold text-charcoal mb-1">Date (YYYY-MM-DD)</label>
            <input
              type="date"
              value={slotDate}
              onChange={(e) => setSlotDate(e.target.value)}
              required
              className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
            />
          </div>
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
        </div>

        <div>
          <label className="block font-semibold text-charcoal mb-1">Slot Duration (Minutes)</label>
          <input
            type="number"
            value={slotDuration}
            onChange={(e) => setSlotDuration(Number(e.target.value))}
            required
            className="w-full bg-canvas border border-input-border rounded-lg p-2.5 font-medium text-charcoal focus:outline-none focus:border-brand focus:bg-card"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 bg-brand-dark text-white font-semibold rounded-lg hover:bg-[#0A2A1A] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {isPending ? 'Generating Slots...' : 'Generate Inspection Slots'}
        </button>
      </form>
    </div>
  );
}
