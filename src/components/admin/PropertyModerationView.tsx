"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Flag,
  FlagOff,
  Loader2,
  MapPin,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  useAdminProperties,
  useDeleteAdminProperty,
  useFlagAdminProperty,
} from "@/hooks/useAdminApi";
import { AdminPropertyItem } from "@/types/admin";
import { PaginationBar } from "@/components/admin/PaginationBar";

interface PropertyModerationViewProps {
  onSuccessToast: (message: string) => void;
  onErrorToast: (message: string) => void;
}

type PendingAction =
  | { type: "flag"; property: AdminPropertyItem; nextFlagged: boolean }
  | { type: "delete"; property: AdminPropertyItem }
  | null;

function formatNaira(amount?: number, currency = "NGN") {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "—";
  const prefix = currency === "NGN" ? "₦" : `${currency} `;
  return `${prefix}${amount.toLocaleString()}`;
}

export function PropertyModerationView({
  onSuccessToast,
  onErrorToast,
}: PropertyModerationViewProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [reason, setReason] = useState("");

  const propertiesQuery = useAdminProperties({
    page,
    limit,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
    listing_type: typeFilter || undefined,
    include_deleted: includeDeleted || undefined,
  });

  const flagMutation = useFlagAdminProperty();
  const deleteMutation = useDeleteAdminProperty();

  const properties = propertiesQuery.data?.data?.properties || [];
  const totalItems = propertiesQuery.data?.data?.total_items ?? properties.length;
  const totalPages = propertiesQuery.data?.data?.total_pages ?? 1;

  const isSubmitting = flagMutation.isPending || deleteMutation.isPending;

  const openActionModal = (action: Exclude<PendingAction, null>) => {
    setPendingAction(action);
    setReason("");
  };

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingAction) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      onErrorToast("Please provide a reason for this moderation action.");
      return;
    }

    try {
      if (pendingAction.type === "flag") {
        await flagMutation.mutateAsync({
          propertyId: pendingAction.property.id,
          payload: {
            is_flagged: pendingAction.nextFlagged,
            reason: trimmedReason,
          },
        });
        onSuccessToast(
          pendingAction.nextFlagged
            ? `Listing ${pendingAction.property.listing_id} flagged.`
            : `Listing ${pendingAction.property.listing_id} unflagged.`
        );
      } else {
        await deleteMutation.mutateAsync({
          propertyId: pendingAction.property.id,
          payload: { reason: trimmedReason },
        });
        onSuccessToast(`Listing ${pendingAction.property.listing_id} deleted.`);
      }
      setPendingAction(null);
      setReason("");
    } catch (err: unknown) {
      onErrorToast(err instanceof Error ? err.message : "Moderation action failed.");
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-hairline shadow-xs overflow-hidden">
      {/* Filter Bar */}
      <div className="p-4 border-b border-hairline flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-silver absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search listing ID, owner, location..."
            className="w-full bg-canvas border border-hairline rounded-lg pl-8 pr-3 py-1.5 text-charcoal focus:outline-none focus:border-brand"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="bg-canvas border border-hairline rounded-lg px-3 py-1.5 font-medium text-charcoal"
        >
          <option value="">All Statuses</option>
          <option value="for_rent">For Rent</option>
          <option value="for_sale">For Sale</option>
          <option value="short_let">Short Let</option>
          <option value="rented">Rented</option>
          <option value="sold">Sold</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="bg-canvas border border-hairline rounded-lg px-3 py-1.5 font-medium text-charcoal"
        >
          <option value="">All Property Types</option>
          <option value="apartment">Apartment</option>
          <option value="house">House</option>
          <option value="land">Land</option>
          <option value="commercial">Commercial</option>
          <option value="office">Office</option>
          <option value="warehouse">Warehouse</option>
          <option value="others">Others</option>
        </select>

        <label className="inline-flex items-center gap-1.5 text-slate font-medium cursor-pointer select-none ml-auto">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => {
              setIncludeDeleted(e.target.checked);
              setPage(1);
            }}
            className="rounded border-hairline accent-brand"
          />
          <span>Include deleted</span>
        </label>
      </div>

      {/* Table Content */}
      {propertiesQuery.isLoading ? (
        <div className="p-10 flex items-center justify-center gap-2 text-xs text-ash">
          <Loader2 className="w-4 h-4 animate-spin text-brand" />
          <span>Loading property listings...</span>
        </div>
      ) : propertiesQuery.error ? (
        <div className="p-6 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {propertiesQuery.error instanceof Error
              ? propertiesQuery.error.message
              : "Unable to load properties."}
          </span>
        </div>
      ) : properties.length === 0 ? (
        <div className="p-12 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-ink">No Listings Found</p>
          <p className="text-xs text-ash">No property listings match your current filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas border-b border-hairline text-slate font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Listing</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Location &amp; Price</th>
                <th className="py-3 px-4">Moderation Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {properties.map((prop) => {
                const location = [prop.city, prop.lga, prop.state].filter(Boolean).join(", ");
                return (
                  <tr key={prop.id} className="hover:bg-subtle/70 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="flex items-start gap-3">
                        {prop.main_image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={prop.main_image}
                            alt={prop.listing_id}
                            className="w-12 h-10 rounded-lg object-cover border border-hairline shrink-0 bg-subtle"
                          />
                        ) : (
                          <div className="w-12 h-10 rounded-lg border border-hairline bg-subtle flex items-center justify-center text-silver shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-bold text-[11px] text-ink">
                              {prop.listing_id}
                            </span>
                            <span className="capitalize px-1.5 py-0.5 rounded bg-subtle text-charcoal border border-hairline text-[10px] font-semibold">
                              {prop.listing_type}
                            </span>
                            <span className="capitalize px-1.5 py-0.5 rounded bg-brand-pale text-brand-dark text-[10px] font-semibold">
                              {prop.status.replace(/_/g, " ")}
                            </span>
                          </div>
                          {prop.property_description && (
                            <p className="text-[11px] text-slate line-clamp-2 mt-0.5">
                              {prop.property_description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-ink">{prop.owner_name || "—"}</p>
                      <p className="text-[11px] text-ash">{prop.owner_email || prop.owner_id}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-ink">{formatNaira(prop.price, prop.currency)}</p>
                      {location && (
                        <p className="text-[11px] text-ash flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[180px]">{location}</span>
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        {prop.is_deleted ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold uppercase">
                            Deleted
                          </span>
                        ) : prop.is_flagged ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                            Flagged
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase">
                            Active
                          </span>
                        )}
                        {prop.flag_reason && prop.is_flagged && (
                          <p className="text-[10px] text-amber-800 max-w-[170px] truncate" title={prop.flag_reason}>
                            {prop.flag_reason}
                          </p>
                        )}
                        {prop.deletion_reason && prop.is_deleted && (
                          <p className="text-[10px] text-red-700 max-w-[170px] truncate" title={prop.deletion_reason}>
                            {prop.deletion_reason}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {prop.is_deleted ? (
                        <span className="text-[11px] text-silver italic">Removed</span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openActionModal({
                                type: "flag",
                                property: prop,
                                nextFlagged: !prop.is_flagged,
                              })
                            }
                            className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                              prop.is_flagged
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                            }`}
                          >
                            {prop.is_flagged ? (
                              <>
                                <FlagOff className="w-3.5 h-3.5" />
                                <span>Unflag</span>
                              </>
                            ) : (
                              <>
                                <Flag className="w-3.5 h-3.5" />
                                <span>Flag</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openActionModal({
                                type: "delete",
                                property: prop,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <PaginationBar
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={limit}
        onPageChange={setPage}
        onPageSizeChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
      />

      {/* Flag / Delete Reason Modal */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-xs">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md border border-hairline overflow-hidden">
            <div className="px-5 py-4 border-b border-hairline flex items-center justify-between">
              <h4 className="text-sm font-bold text-ink">
                {pendingAction.type === "delete"
                  ? "Delete Property Listing"
                  : pendingAction.nextFlagged
                    ? "Flag Property Listing"
                    : "Unflag Property Listing"}
              </h4>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="text-silver hover:text-charcoal p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmAction} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-canvas border border-hairline">
                <p className="font-mono font-bold text-ink">{pendingAction.property.listing_id}</p>
                <p className="text-slate mt-0.5">
                  Owner: {pendingAction.property.owner_name || pendingAction.property.owner_email}
                </p>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1.5">
                  Moderation Reason *
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  required
                  placeholder={
                    pendingAction.type === "delete"
                      ? "e.g. Duplicate property listing or policy violation"
                      : pendingAction.nextFlagged
                        ? "e.g. Inaccurate property information"
                        : "e.g. Listing details verified and corrected"
                  }
                  className="w-full bg-canvas border border-hairline rounded-lg p-2.5 resize-none focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className="px-3.5 py-2 rounded-lg border border-hairline bg-card text-charcoal font-semibold hover:bg-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !reason.trim()}
                  className={`px-4 py-2 rounded-lg text-white font-bold cursor-pointer disabled:opacity-50 ${
                    pendingAction.type === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-brand hover:bg-brand-dark"
                  }`}
                >
                  {isSubmitting
                    ? "Submitting..."
                    : pendingAction.type === "delete"
                      ? "Confirm Delete"
                      : pendingAction.nextFlagged
                        ? "Confirm Flag"
                        : "Confirm Unflag"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

