export interface LegalPractitionerProfile {
  id: string;
  user_id: string;
  full_name: string;
  law_firm: string;
  bar_number: string;
  jurisdiction_state: string;
  office_address: string;
  phone_number: string;
  signature_url?: string;
  stamp_seal_url?: string;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateLegalProfilePayload {
  full_name: string;
  bar_number: string;
  law_firm: string;
  office_address: string;
  jurisdiction_state: string;
  phone_number: string;
  signature_url?: string;
  stamp_seal_url?: string;
}

export interface LegalReviewQueueParams {
  page?: number;
  limit?: number;
  document_type?: string;
}

export interface LegalDocumentItem {
  id: string;
  document_type: string;
  document_number: string;
  title: string;
  issuer_id?: string;
  recipient_id?: string;
  status?: string;
  review_status?: string;
  content?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface LegalReviewQueueResponseData {
  queue: LegalDocumentItem[];
  pagination?: {
    current_page: number;
    per_page: number;
    total_records: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

export interface LegalReviewHistoryEntry {
  id?: string;
  action?: string;
  status?: string;
  reviewer_id?: string;
  reviewer_name?: string;
  notes?: string;
  created_at?: string;
}

export interface LegalDocumentReviewDetailData {
  document: LegalDocumentItem;
  audit_history?: LegalReviewHistoryEntry[];
  review_history?: LegalReviewHistoryEntry[];
}

export interface LegalDocumentDecisionPayload {
  notes: string;
}

