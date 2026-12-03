import { adminFetch } from "@/lib/api-client";
import type { ApiResponse } from "@/types/admin";
import type {
  LegalDocumentDecisionPayload,
  LegalDocumentItem,
  LegalDocumentReviewDetailData,
  LegalPractitionerProfile,
  LegalReviewQueueParams,
  LegalReviewQueueResponseData,
  UpdateLegalProfilePayload,
} from "@/types/legal";

export const legalService = {
  /** GET /legal/profile */
  async getProfile(): Promise<ApiResponse<LegalPractitionerProfile>> {
    return adminFetch<ApiResponse<LegalPractitionerProfile>>("/legal/profile");
  },

  /** PUT /legal/profile */
  async updateProfile(
    payload: UpdateLegalProfilePayload
  ): Promise<ApiResponse<LegalPractitionerProfile>> {
    return adminFetch<ApiResponse<LegalPractitionerProfile>>("/legal/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /** GET /legal/review-queue */
  async getReviewQueue(
    params: LegalReviewQueueParams = {}
  ): Promise<ApiResponse<LegalReviewQueueResponseData>> {
    const query = new URLSearchParams();
    if (params.page) query.append("page", String(params.page));
    if (params.limit) query.append("limit", String(params.limit));
    if (params.document_type) query.append("document_type", params.document_type);
    const qs = query.toString();
    return adminFetch<ApiResponse<LegalReviewQueueResponseData>>(
      `/legal/review-queue${qs ? `?${qs}` : ""}`
    );
  },

  /** GET /legal/documents/:documentId/review */
  async getDocumentReview(
    documentId: string
  ): Promise<ApiResponse<LegalDocumentReviewDetailData>> {
    return adminFetch<ApiResponse<LegalDocumentReviewDetailData>>(
      `/legal/documents/${documentId}/review`
    );
  },

  /** POST /legal/documents/:documentId/approve */
  async approveDocument(
    documentId: string,
    payload: LegalDocumentDecisionPayload
  ): Promise<ApiResponse<LegalDocumentItem>> {
    return adminFetch<ApiResponse<LegalDocumentItem>>(
      `/legal/documents/${documentId}/approve`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /** POST /legal/documents/:documentId/disapprove */
  async disapproveDocument(
    documentId: string,
    payload: LegalDocumentDecisionPayload
  ): Promise<ApiResponse<void>> {
    return adminFetch<ApiResponse<void>>(`/legal/documents/${documentId}/disapprove`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

