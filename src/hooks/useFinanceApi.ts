import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminQueryOptions } from "@/lib/admin-query";
import type { PortalStaffRole } from "@/lib/auth-contract";
import { useAuth } from "@/providers/AuthProvider";
import { financeService } from "@/services/financeService";
import type {
  FinanceTransactionsFilterParams,
  FinanceWalletsFilterParams,
  UpdateAccountantProfilePayload,
} from "@/types/finance";

export const FINANCE_QUERY_KEYS = {
  profile: ["finance", "profile"],
  overview: ["finance", "overview"],
  wallets: (params?: FinanceWalletsFilterParams) => ["finance", "wallets", params],
  walletDetail: (userId: string) => ["finance", "wallet", userId],
  freezeLogs: (userId?: string) => ["finance", "freeze-logs", userId],
  transactions: (params?: FinanceTransactionsFilterParams) => ["finance", "transactions", params],
  transactionDetail: (id: string) => ["finance", "transaction", id],
  feeSettings: ["finance", "fee-settings"],
};

const FINANCE_ALLOWED_ROLES: readonly PortalStaffRole[] = ["accountant", "admin"];

function useFinanceQuery<T>(options: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
  enabled?: boolean;
}) {
  const { session, user } = useAuth();
  const roleAllowed = Boolean(user && FINANCE_ALLOWED_ROLES.includes(user.role));
  return useQuery(
    adminQueryOptions(
      {
        queryKey: options.queryKey,
        queryFn: options.queryFn,
        enabled: (options.enabled ?? true) && roleAllowed,
      },
      session.key
    )
  );
}

export function useFinanceProfile(enabled = true) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.profile,
    queryFn: () => financeService.getProfile(),
    enabled,
  });
}

export function useUpdateFinanceProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAccountantProfilePayload) =>
      financeService.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.profile });
    },
  });
}

export function useFinanceOverview() {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.overview,
    queryFn: () => financeService.getOverview(),
  });
}

export function useFinanceWallets(params: FinanceWalletsFilterParams = {}) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.wallets(params),
    queryFn: () => financeService.getWallets(params),
  });
}

export function useFinanceWalletDetail(userId: string) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.walletDetail(userId),
    queryFn: () => financeService.getWalletByUserId(userId),
    enabled: Boolean(userId),
  });
}

export function useFreezeWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, note }: { userId: string; note: string }) =>
      financeService.freezeWallet(userId, note),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["finance", "wallets"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.walletDetail(userId) });
      queryClient.invalidateQueries({ queryKey: ["finance", "freeze-logs"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.overview });
    },
  });
}

export function useUnfreezeWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, note }: { userId: string; note: string }) =>
      financeService.unfreezeWallet(userId, note),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["finance", "wallets"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.walletDetail(userId) });
      queryClient.invalidateQueries({ queryKey: ["finance", "freeze-logs"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.overview });
    },
  });
}

export function useFinanceFreezeLogs(userId?: string) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.freezeLogs(userId),
    queryFn: () => financeService.getFreezeLogs(userId),
  });
}

export function useFinanceTransactions(params: FinanceTransactionsFilterParams = {}) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.transactions(params),
    queryFn: () => financeService.getTransactions(params),
  });
}

export function useFinanceTransactionDetail(transactionId: string) {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.transactionDetail(transactionId),
    queryFn: () => financeService.getTransactionById(transactionId),
    enabled: Boolean(transactionId),
  });
}

export function useVerifyFinanceTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transactionId: string) => financeService.verifyTransaction(transactionId),
    onSuccess: (_, transactionId) => {
      queryClient.invalidateQueries({ queryKey: ["finance", "transactions"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.transactionDetail(transactionId) });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.overview });
    },
  });
}

export function useRetryFinanceTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transactionId: string) => financeService.retryTransfer(transactionId),
    onSuccess: (_, transactionId) => {
      queryClient.invalidateQueries({ queryKey: ["finance", "transactions"] });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.transactionDetail(transactionId) });
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEYS.overview });
    },
  });
}

export function useFinanceFeeSettings() {
  return useFinanceQuery({
    queryKey: FINANCE_QUERY_KEYS.feeSettings,
    queryFn: () => financeService.getFeeSettings(),
  });
}

