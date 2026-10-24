import { ApiError } from './api-error';
import { requireAdminAccess } from './api-client';

export function adminQueryOptions<T>(options: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
  enabled?: boolean;
}, sessionKey: string | null) {
  return {
    ...options,
    queryKey: [...options.queryKey, { session: sessionKey }],
    enabled: sessionKey !== null && options.enabled !== false,
    queryFn: () => {
      // Also protects explicit refetch() calls on disabled or stale observers.
      requireAdminAccess(sessionKey);
      return options.queryFn();
    },
    retry: (failureCount: number, error: unknown) => failureCount < 3 && !(error instanceof ApiError && [401, 403].includes(error.status)) && !(error instanceof Error && error.name === 'AbortError'),
  };
}
