import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminQueryOptions } from "@/lib/admin-query";
import type { PortalStaffRole } from "@/lib/auth-contract";
import { useAuth } from "@/providers/AuthProvider";
import { legalService } from "@/services/legalService";
import type {
  LegalDocumentDecisionPayload,
  LegalReviewQueueParams,
  UpdateLegalProfilePayload,
} from "@/types/legal";

export const LEGAL_QUERY_KEYS = {
  profile: ["legal", "profile"],
  reviewQueue: (params?: LegalReviewQueueParams) => ["legal", "review-queue", params],
  documentReview: (documentId: string) => ["legal", "document-review", documentId],
};

const LEGAL_ALLOWED_ROLES: readonly PortalStaffRole[] = ["legal_practitioner", "admin"];

function useLegalQuery<T>(options: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
  enabled?: boolean;
}) {
  const { session, user } = useAuth();
  const roleAllowed = Boolean(user && LEGAL_ALLOWED_ROLES.includes(user.role));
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

export function useLegalProfile(enabled = true) {
  return useLegalQuery({
    queryKey: LEGAL_QUERY_KEYS.profile,
    queryFn: () => legalService.getProfile(),
    enabled,
  });
}

export function useUpdateLegalProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLegalProfilePayload) => legalService.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEGAL_QUERY_KEYS.profile });
    },
  });
}

export function useLegalReviewQueue(params: LegalReviewQueueParams = {}) {
  return useLegalQuery({
    queryKey: LEGAL_QUERY_KEYS.reviewQueue(params),
    queryFn: () => legalService.getReviewQueue(params),
  });
}

export function useLegalDocumentReview(documentId: string) {
  return useLegalQuery({
    queryKey: LEGAL_QUERY_KEYS.documentReview(documentId),
    queryFn: () => legalService.getDocumentReview(documentId),
    enabled: Boolean(documentId),
  });
}

export function useApproveLegalDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      documentId,
      payload,
    }: {
      documentId: string;
      payload: LegalDocumentDecisionPayload;
    }) => legalService.approveDocument(documentId, payload),
    onSuccess: (_, { documentId }) => {
      queryClient.invalidateQueries({ queryKey: ["legal", "review-queue"] });
      queryClient.invalidateQueries({ queryKey: LEGAL_QUERY_KEYS.documentReview(documentId) });
    },
  });
}

export function useDisapproveLegalDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      documentId,
      payload,
    }: {
      documentId: string;
      payload: LegalDocumentDecisionPayload;
    }) => legalService.disapproveDocument(documentId, payload),
    onSuccess: (_, { documentId }) => {
      queryClient.invalidateQueries({ queryKey: ["legal", "review-queue"] });
      queryClient.invalidateQueries({ queryKey: LEGAL_QUERY_KEYS.documentReview(documentId) });
    },
  });
}

