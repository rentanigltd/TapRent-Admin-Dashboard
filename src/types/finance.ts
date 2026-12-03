import type { PlatformService, WithdrawalFeeSettings } from "./admin";

export interface AccountantProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role?: string;
  avatar_url?: string;
  staff_id?: string;
  title?: string;
  department?: string;
  professional_certification?: string;
  certification_number?: string;
  office_location?: string;
  is_email_verified?: boolean;
  is_phone_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateAccountantProfilePayload {
  full_name?: string;
  phone_number?: string;
  avatar_url?: string;
  staff_id?: string;
  title?: string;
  department?: string;
  professional_certification?: string;
  certification_number?: string;
  office_location?: string;
}

export interface FinanceOverviewData {
  total_wallet_balance?: number;
  total_escrow_balance?: number;
  total_pending_balance?: number;
  total_platform_revenue?: number;
  total_gross_volume?: number;
  total_transactions?: number;
  pending_transactions_count?: number;
  failed_payouts_count?: number;
  frozen_wallets_count?: number;
  total_wallets_count?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface FinanceWalletsFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  is_frozen?: boolean;
  role?: string;
  sort_by?: string;
}

export interface FinanceWalletSummary {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  currency: string;
  individual_wallet_balance: number;
  pending_balance: number;
  escrow_balance: number;
  is_frozen: boolean;
  masked_bank_account?: {
    bank_name?: string;
    account_holder_name?: string;
    masked_account_number?: string;
  };
  freeze_details?: {
    frozen_by_id?: string;
    frozen_by_name?: string;
    frozen_at?: string;
    freeze_reason?: string;
    unfrozen_by_id?: string;
    unfrozen_by_name?: string;
    unfrozen_at?: string;
  };
  updated_at?: string;
}

export interface FinanceWalletsResponseData {
  wallets: FinanceWalletSummary[];
  total?: number;
  total_records?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
}

export interface WalletFreezeLogItem {
  id: string;
  wallet_id?: string;
  target_user_id: string;
  target_user_name?: string;
  actor_id?: string;
  actor_name?: string;
  actor_role?: string;
  action: "freeze" | "unfreeze" | string;
  note?: string;
  ip_address?: string;
  created_at: string;
}

export interface FinanceTransaction {
  app_txn_id: string;
  transaction_date: string;
  transaction_reference: string;
  paystack_reference?: string;
  payment_channel: string;
  entry_type: string;
  category: string;
  user_id: string;
  user_name?: string;
  property_id?: string;
  listing_id?: string;
  currency: string;
  gross_amount: number;
  platform_fee: number;
  paystack_fee: number;
  net_amount: number;
  status: string;
  narration?: string;
  record_origin?: string;
  can_retry_transfer?: boolean;
  [key: string]: unknown;
}

export interface FinanceWalletDetailData {
  user_wallet: FinanceWalletSummary;
  freeze_history: WalletFreezeLogItem[];
  recent_transactions: FinanceTransaction[];
}

export interface FinanceTransactionsFilterParams {
  page?: number;
  limit?: number;
  status?: string;
  payment_channel?: string;
  category?: string;
  property_id?: string;
  user_id?: string;
  search?: string;
  sort_by?: string;
}

export interface FinanceTransactionsResponseData {
  transactions: FinanceTransaction[];
  total?: number;
  total_records?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
}

export interface TransactionVerificationResult {
  app_txn_id: string;
  transaction_reference: string;
  verification_mode: string;
  local_status_before: string;
  local_status_after: string;
  gateway_status?: string;
  paystack_reference?: string;
  gross_amount: number;
  platform_fee: number;
  paystack_fee: number;
  net_amount: number;
  ledger_balanced?: boolean;
  downstream_fulfilled?: boolean;
  downstream_entity_type?: string;
  downstream_entity_id?: string;
  reconciled: boolean;
  summary_message: string;
}

export interface FinanceFeeSettingsData {
  withdrawal_fee_settings?: WithdrawalFeeSettings;
  platform_services?: PlatformService[];
}

