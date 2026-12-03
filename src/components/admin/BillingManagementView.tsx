"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CreditCard,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  useBillingPlans,
  useBillingServices,
  useCreateBillingPlan,
  useDeleteStatePrice,
  usePlanStatePrices,
  useSetStatePrice,
  useToggleServiceMonetization,
  useUpdateServiceFreemiumRules,
} from "@/hooks/useAdminApi";
import type { BillingPlan, PlatformService } from "@/types/admin";

interface BillingManagementViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

export function BillingManagementView({
  onSuccessToast,
  onErrorToast,
}: BillingManagementViewProps) {
  const servicesQuery = useBillingServices();
  const plansQuery = useBillingPlans();
  const toggleMonetization = useToggleServiceMonetization();
  const updateFreemium = useUpdateServiceFreemiumRules();
  const createPlan = useCreateBillingPlan();
  const setStatePrice = useSetStatePrice();
  const deleteStatePrice = useDeleteStatePrice();

  // Freemium Rules Editor state
  const [editingServiceCode, setEditingServiceCode] = useState<string | null>(null);
  const [freemiumJson, setFreemiumJson] = useState("{}");

  // Create Plan Form state
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [serviceCode, setServiceCode] = useState("property_posting");
  const [planCode, setPlanCode] = useState("");
  const [planName, setPlanName] = useState("");
  const [billingType, setBillingType] = useState<"duration_pass" | "recurring" | "pay_per_use">(
    "duration_pass"
  );
  const [durationDays, setDurationDays] = useState("30");
  const [unitsCredited, setUnitsCredited] = useState("0");
  const [planActive, setPlanActive] = useState(true);

  // State Pricing Override state
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [overrideState, setOverrideState] = useState("Lagos");
  const [overridePrice, setOverridePrice] = useState("");
  const statePricesQuery = usePlanStatePrices(selectedPlanId);

  const services: PlatformService[] = Array.isArray(servicesQuery.data?.data)
    ? servicesQuery.data.data
    : [];
  const plans: BillingPlan[] = Array.isArray(plansQuery.data?.data) ? plansQuery.data.data : [];
  const statePrices = Array.isArray(statePricesQuery.data?.data) ? statePricesQuery.data.data : [];

  const handleToggleMonetization = async (svc: PlatformService) => {
    try {
      await toggleMonetization.mutateAsync({
        serviceCode: svc.code,
        payload: { is_monetized: !svc.is_monetized },
      });
      onSuccessToast(
        `${svc.name} monetization ${!svc.is_monetized ? "enabled" : "disabled"}.`
      );
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to toggle service monetization.");
    }
  };

  const handleOpenFreemiumEditor = (svc: PlatformService) => {
    setEditingServiceCode(svc.code);
    setFreemiumJson(JSON.stringify(svc.freemium_rules || {}, null, 2));
  };

  const handleSaveFreemiumRules = async () => {
    if (!editingServiceCode) return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(freemiumJson);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Freemium rules must be a JSON object.");
      }
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Invalid JSON format for freemium rules.");
      return;
    }

    try {
      await updateFreemium.mutateAsync({
        serviceCode: editingServiceCode,
        payload: { freemium_rules: parsed },
      });
      onSuccessToast(`Freemium rules updated for ${editingServiceCode}.`);
      setEditingServiceCode(null);
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to update freemium rules.");
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceCode.trim() || !planCode.trim() || !planName.trim()) {
      onErrorToast("Service code, plan code, and plan name are required.");
      return;
    }

    try {
      await createPlan.mutateAsync({
        service_code: serviceCode.trim(),
        code: planCode.trim(),
        name: planName.trim(),
        billing_type: billingType,
        duration_days: Number(durationDays) || 0,
        units_credited: Number(unitsCredited) || 0,
        is_active: planActive,
      });
      onSuccessToast(`Billing plan "${planName.trim()}" created successfully.`);
      setPlanCode("");
      setPlanName("");
      setShowCreatePlan(false);
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to create billing plan.");
    }
  };

  const handleSaveStatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanId || !overrideState.trim()) {
      onErrorToast("Select a plan and enter a state name.");
      return;
    }
    const priceNum = Number(overridePrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      onErrorToast("Price must be a valid non-negative NGN amount.");
      return;
    }

    try {
      await setStatePrice.mutateAsync({
        planId: selectedPlanId,
        state: overrideState.trim(),
        payload: { price: priceNum, currency: "NGN", is_active: true },
      });
      onSuccessToast(`State price override saved for ${overrideState.trim()}.`);
      setOverridePrice("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to save state price override.");
    }
  };

  const handleDeleteStatePrice = async (stateName: string) => {
    if (!selectedPlanId) return;
    try {
      await deleteStatePrice.mutateAsync({ planId: selectedPlanId, state: stateName });
      onSuccessToast(`Removed state price override for ${stateName}.`);
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Failed to delete state price override.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Platform Services & Monetization Kill-Switch + Freemium Rules */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5 text-[#0F3D26]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Platform Services, Monetization &amp; Freemium Rules
              </h3>
              <p className="text-xs text-slate-500">
                Toggle service monetization kill-switches and configure free-tier rules per service
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void servicesQuery.refetch()}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {servicesQuery.isLoading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
            <span>Loading platform services...</span>
          </div>
        ) : servicesQuery.error ? (
          <div className="p-6 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>
              {servicesQuery.error instanceof Error
                ? servicesQuery.error.message
                : "Failed to load platform services."}
            </span>
          </div>
        ) : services.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No platform services configured yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {services.map((svc) => (
              <div key={svc.code} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{svc.name}</span>
                      <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                        {svc.code}
                      </code>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          svc.is_monetized
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {svc.is_monetized ? "MONETIZED" : "FREE / OFF"}
                      </span>
                    </div>
                    {svc.description && (
                      <p className="text-xs text-slate-500 mt-1">{svc.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenFreemiumEditor(svc)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit Freemium Rules
                    </button>
                    <button
                      type="button"
                      disabled={toggleMonetization.isPending}
                      onClick={() => void handleToggleMonetization(svc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        svc.is_monetized
                          ? "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                          : "bg-[#0F3D26] text-white hover:bg-[#1A5C3A]"
                      }`}
                    >
                      {svc.is_monetized ? "Disable Monetization" : "Enable Monetization"}
                    </button>
                  </div>
                </div>

                {editingServiceCode === svc.code && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                    <label className="block font-semibold text-slate-700">
                      Freemium Rules JSON ({svc.code})
                    </label>
                    <textarea
                      value={freemiumJson}
                      onChange={(e) => setFreemiumJson(e.target.value)}
                      rows={5}
                      className="w-full font-mono text-[11px] bg-white border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-[#1A5C3A]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingServiceCode(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={updateFreemium.isPending}
                        onClick={() => void handleSaveFreemiumRules()}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {updateFreemium.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        <span>Save Rules</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Dynamic Billing Plans + Create Plan */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D26]/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-[#0F3D26]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Dynamic Billing Plans Catalog</h3>
              <p className="text-xs text-slate-500">
                Manage subscription, boost (15d / 30d / 3m), and standalone property posting plans
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreatePlan((prev) => !prev)}
            className="px-3.5 py-2 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showCreatePlan ? "Close Form" : "Create Plan"}</span>
          </button>
        </div>

        {showCreatePlan && (
          <form
            onSubmit={handleCreatePlan}
            className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs"
          >
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Service Code *</label>
              <input
                type="text"
                value={serviceCode}
                onChange={(e) => setServiceCode(e.target.value)}
                placeholder="e.g. property_posting, property_boost"
                required
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Plan Code *</label>
              <input
                type="text"
                value={planCode}
                onChange={(e) => setPlanCode(e.target.value)}
                placeholder="e.g. boost_15d"
                required
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Plan Name *</label>
              <input
                type="text"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="e.g. 15-Day Property Boost"
                required
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Billing Type</label>
              <select
                value={billingType}
                onChange={(e) =>
                  setBillingType(e.target.value as "duration_pass" | "recurring" | "pay_per_use")
                }
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              >
                <option value="duration_pass">Duration Pass</option>
                <option value="recurring">Recurring Subscription</option>
                <option value="pay_per_use">Pay Per Use</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Duration (Days)</label>
              <input
                type="number"
                min="0"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Units Credited</label>
              <input
                type="number"
                min="0"
                value={unitsCredited}
                onChange={(e) => setUnitsCredited(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
              />
            </div>
            <div className="md:col-span-3 flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planActive}
                  onChange={(e) => setPlanActive(e.target.checked)}
                  className="accent-[#0F3D26]"
                />
                Active immediately in catalog
              </label>
              <button
                type="submit"
                disabled={createPlan.isPending}
                className="px-4 py-2 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {createPlan.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Billing Plan</span>
              </button>
            </div>
          </form>
        )}

        {plansQuery.isLoading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
            <span>Loading billing plans...</span>
          </div>
        ) : plans.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No billing plans returned by the server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Billing Type</th>
                  <th className="px-4 py-3">Duration / Units</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">State Pricing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-slate-900">{plan.name}</p>
                      <code className="text-[10px] text-slate-500">{plan.code}</code>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">{plan.service_code}</td>
                    <td className="px-4 py-3.5 text-slate-600">{plan.billing_type}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {plan.duration_days}d · {plan.units_credited} units
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          plan.is_active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {plan.is_active ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          selectedPlanId === plan.id
                            ? "bg-[#0F3D26] text-white"
                            : "border border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {selectedPlanId === plan.id ? "Selected" : "Manage Prices"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. State Price Overrides for Selected Plan */}
      {selectedPlanId && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-[#0F3D26]" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Localized State Price Overrides
              </h4>
              <p className="text-xs text-slate-500">Plan ID: {selectedPlanId}</p>
            </div>
          </div>

          <form
            onSubmit={handleSaveStatePrice}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200"
          >
            <input
              type="text"
              value={overrideState}
              onChange={(e) => setOverrideState(e.target.value)}
              placeholder="State (e.g. Lagos, Rivers, Abuja)"
              required
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
            />
            <input
              type="number"
              min="0"
              value={overridePrice}
              onChange={(e) => setOverridePrice(e.target.value)}
              placeholder="Price in NGN (e.g. 5000)"
              required
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#1A5C3A]"
            />
            <button
              type="submit"
              disabled={setStatePrice.isPending}
              className="px-4 py-2 bg-[#0F3D26] hover:bg-[#1A5C3A] text-white font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              {setStatePrice.isPending ? "Saving..." : "Set State Price"}
            </button>
          </form>

          {statePricesQuery.isLoading ? (
            <div className="py-4 text-xs text-slate-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1A5C3A]" />
              <span>Loading state prices...</span>
            </div>
          ) : statePrices.length === 0 ? (
            <p className="text-xs text-slate-500">No state price overrides set for this plan.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
              {statePrices.map((sp) => (
                <div key={sp.id || sp.state} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{sp.state}</span>
                    <span className="ml-3 text-emerald-800 font-semibold">
                      ₦{Number(sp.price || 0).toLocaleString()} {sp.currency || "NGN"}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={deleteStatePrice.isPending}
                    onClick={() => void handleDeleteStatePrice(sp.state)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    title="Delete state price override"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

