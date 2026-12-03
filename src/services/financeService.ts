import { adminFetch, requireAdminAccess } from "@/lib/api-client";
import type { ApiResponse } from "@/types/admin";
import type {
  AccountantProfile,
  FinanceFeeSettingsData,
  FinanceOverviewData,
  FinanceTransaction,
  FinanceTransactionsFilterParams,
  FinanceTransactionsResponseData,
  FinanceWalletDetailData,
  FinanceWalletsFilterParams,
  FinanceWalletsResponseData,
  FinanceWalletSummary,
  TransactionVerificationResult,
  UpdateAccountantProfilePayload,
  WalletFreezeLogItem,
} from "@/types/finance";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

function buildTransactionsQuery(params: FinanceTransactionsFilterParams = {}): string {
  const query = new URLSearchParams();
  if (params.page) query.append("page", String(params.page));
  if (params.limit) query.append("limit", String(params.limit));
  if (params.status) query.append("status", params.status);
  if (params.payment_channel) query.append("payment_channel", params.payment_channel);
  if (params.category) query.append("category", params.category);
  if (params.property_id) query.append("property_id", params.property_id);
  if (params.user_id) query.append("user_id", params.user_id);
  if (params.search) query.append("search", params.search);
  if (params.sort_by) query.append("sort_by", params.sort_by);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export const financeService = {
  /** GET /finance/profile */
  async getProfile(): Promise<ApiResponse<AccountantProfile>> {
    return adminFetch<ApiResponse<AccountantProfile>>("/finance/profile");
  },

  /** PATCH /finance/profile */
  async updateProfile(
    payload: UpdateAccountantProfilePayload
  ): Promise<ApiResponse<AccountantProfile>> {
    return adminFetch<ApiResponse<AccountantProfile>>("/finance/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  /** GET /finance/overview */
  async getOverview(): Promise<ApiResponse<FinanceOverviewData>> {
    return adminFetch<ApiResponse<FinanceOverviewData>>("/finance/overview");
  },

  /** GET /finance/wallets */
  async getWallets(
    params: FinanceWalletsFilterParams = {}
  ): Promise<ApiResponse<FinanceWalletsResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    if (params.search) query.append("search", params.search);
    if (params.is_frozen !== undefined) query.append("is_frozen", String(params.is_frozen));
    if (params.role) query.append("role", params.role);
    if (params.sort_by) query.append("sort_by", params.sort_by);
    const qs = query.toString();
    return adminFetch<ApiResponse<FinanceWalletsResponseData>>(
      `/finance/wallets${qs ? `?${qs}` : ""}`
    );
  },

  /** GET /finance/wallets/:user_id */
  async getWalletByUserId(userId: string): Promise<ApiResponse<FinanceWalletDetailData>> {
    return adminFetch<ApiResponse<FinanceWalletDetailData>>(`/finance/wallets/${userId}`);
  },

  /** POST /finance/wallets/:user_id/freeze */
  async freezeWallet(
    userId: string,
    note: string
  ): Promise<ApiResponse<FinanceWalletSummary>> {
    return adminFetch<ApiResponse<FinanceWalletSummary>>(`/finance/wallets/${userId}/freeze`, {
      method: "POST",
      body: JSON.stringify({ note }),
    });
  },

  /** POST /finance/wallets/:user_id/unfreeze */
  async unfreezeWallet(
    userId: string,
    note: string
  ): Promise<ApiResponse<FinanceWalletSummary>> {
    return adminFetch<ApiResponse<FinanceWalletSummary>>(`/finance/wallets/${userId}/unfreeze`, {
      method: "POST",
      body: JSON.stringify({ note }),
    });
  },

  /** GET /finance/wallets/freeze-logs */
  async getFreezeLogs(userId?: string): Promise<ApiResponse<WalletFreezeLogItem[]>> {
    const qs = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
    return adminFetch<ApiResponse<WalletFreezeLogItem[]>>(`/finance/wallets/freeze-logs${qs}`);
  },

  /** GET /finance/transactions */
  async getTransactions(
    params: FinanceTransactionsFilterParams = {}
  ): Promise<ApiResponse<FinanceTransactionsResponseData>> {
    return adminFetch<ApiResponse<FinanceTransactionsResponseData>>(
      `/finance/transactions${buildTransactionsQuery(params)}`
    );
  },

  /** GET /finance/transactions/:id */
  async getTransactionById(transactionId: string): Promise<ApiResponse<FinanceTransaction>> {
    return adminFetch<ApiResponse<FinanceTransaction>>(`/finance/transactions/${transactionId}`);
  },

  /** GET /finance/transactions/export — streams CSV using active authenticated Bearer token */
  async exportTransactionsCsv(params: FinanceTransactionsFilterParams = {}): Promise<Blob> {
    const access = requireAdminAccess();
    const url = `${BASE_URL}/finance/transactions/export${buildTransactionsQuery(params)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${access.token}` },
      cache: "no-store",
      signal: access.signal,
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) access.reject(res.status);
      const errText = await res.text();
      throw new Error(errText || `Export failed with HTTP ${res.status}`);
    }
    return res.blob();
  },

  /** POST /finance/transactions/:id/verify */
  async verifyTransaction(
    transactionId: string
  ): Promise<ApiResponse<TransactionVerificationResult>> {
    return adminFetch<ApiResponse<TransactionVerificationResult>>(
      `/finance/transactions/${transactionId}/verify`,
      { method: "POST" }
    );
  },

  /** POST /finance/transactions/:id/retry-transfer */
  async retryTransfer(transactionId: string): Promise<ApiResponse<Record<string, unknown>>> {
    return adminFetch<ApiResponse<Record<string, unknown>>>(
      `/finance/transactions/${transactionId}/retry-transfer`,
      { method: "POST" }
    );
  },

  /** GET /finance/fee-settings (read-only) */
  async getFeeSettings(): Promise<ApiResponse<FinanceFeeSettingsData>> {
    return adminFetch<ApiResponse<FinanceFeeSettingsData>>("/finance/fee-settings");
  },
};

