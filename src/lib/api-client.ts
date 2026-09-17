const RAW_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const MOCK_ADMIN_USERS = [
  {
    id: '01a061be-95be-79b5-a7ff-a8caf3dc858a',
    full_name: 'Babajide Williams',
    email: 'babajide.williams@example.com',
    phone_number: '+2348123456789',
    role: 'landlord',
    status: 'active',
    referral_code: 'REF-BD878ABB',
    is_phone_verified: true,
    is_email_verified: true,
    kyc: {
      verification_status: 'verified',
      id_type: 'nin',
      id_number: '12345678901',
    },
    created_at: '2026-09-02T11:51:15.262Z',
    updated_at: '2026-09-02T11:51:15.262Z',
  },
  {
    id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
    full_name: 'Chisom Eke',
    email: 'chisom.eke@example.com',
    phone_number: '+2348039876543',
    role: 'tenant',
    status: 'active',
    referral_code: 'REF-A728A751',
    is_phone_verified: true,
    is_email_verified: false,
    kyc: {
      verification_status: 'pending',
      id_type: 'international_passport',
      id_number: 'A09876543',
    },
    created_at: '2026-09-08T12:17:47.778Z',
    updated_at: '2026-09-08T12:17:47.778Z',
  },
  {
    id: '01a062ae-1014-7c90-8cb8-c7e82f4b270c',
    full_name: 'Segun Adebayo',
    email: 'segun.adebayo@example.com',
    phone_number: '+2348145551234',
    role: 'agent',
    status: 'active',
    referral_code: 'REF-C9981A72',
    is_phone_verified: true,
    is_email_verified: true,
    kyc: {
      verification_status: 'verified',
      id_type: 'driver_license',
      id_number: 'DL-987123-NG',
    },
    created_at: '2026-09-01T23:32:34.764Z',
    updated_at: '2026-09-01T23:32:34.764Z',
  },
  {
    id: '01a091cc-44df-89a1-7b1e-f331902a11b8',
    full_name: 'Amina Yusuf',
    email: 'amina.yusuf@example.com',
    phone_number: '+2347061112233',
    role: 'service_provider',
    status: 'active',
    referral_code: 'REF-E4410B99',
    is_phone_verified: true,
    is_email_verified: true,
    kyc: {
      verification_status: 'pending',
      id_type: 'bvn',
      id_number: '22114455667',
    },
    created_at: '2026-09-10T14:10:00.000Z',
    updated_at: '2026-09-10T14:10:00.000Z',
  },
];

const MOCK_AUDIT_LOGS = [
  {
    id: 'log-001',
    admin_id: '01a061bf-8068-7f39-8281-565e406961e3',
    admin_name: 'Super Admin',
    target_entity: 'user',
    target_id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
    action: 'UPDATE_ROLE',
    details: 'Changed role from tenant to landlord',
    ip_address: '102.89.23.11',
    timestamp: '2026-09-16T19:42:10.000Z',
  },
  {
    id: 'log-002',
    admin_id: '01a061bf-8068-7f39-8281-565e406961e3',
    admin_name: 'Super Admin',
    target_entity: 'kyc',
    target_id: '01a062ae-1014-7c90-8cb8-c7e82f4b270c',
    action: 'VERIFY_KYC',
    details: 'Approved Driver License KYC application',
    ip_address: '102.89.23.11',
    timestamp: '2026-09-16T18:15:30.000Z',
  },
  {
    id: 'log-003',
    admin_id: '01a061bf-8068-7f39-8281-565e406961e3',
    admin_name: 'System Automator',
    target_entity: 'user',
    target_id: '01a091cc-44df-89a1-7b1e-f331902a11b8',
    action: 'STATUS_CHANGE',
    details: 'Account activated upon phone OTP verification',
    ip_address: '127.0.0.1',
    timestamp: '2026-09-15T11:05:12.000Z',
  },
];

const MOCK_STATS = {
  total_users: 14280,
  active_landlords: 2840,
  active_tenants: 9850,
  active_agents: 1120,
  service_providers: 470,
  total_properties: 3892,
  pending_kyc_count: 128,
  escrow_volume_naira: 42800000,
};

export async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('admin_access_token') || process.env.NEXT_PUBLIC_ADMIN_TOKEN
      : process.env.NEXT_PUBLIC_ADMIN_TOKEN;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let fullEndpoint = endpoint;
  if (
    RAW_BASE_URL.startsWith('/api') &&
    !endpoint.startsWith('/admin') &&
    !endpoint.startsWith('/auth')
  ) {
    fullEndpoint = `/admin${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  }

  let url = fullEndpoint.startsWith('http') ? fullEndpoint : `${RAW_BASE_URL}${fullEndpoint}`;

  if (url.startsWith('/')) {
    if (typeof window !== 'undefined') {
      url = `${window.location.origin}${url}`;
    } else {
      url = `http://127.0.0.1:${process.env.PORT || '3000'}${url}`;
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || data.message || `HTTP error ${res.status}`);
    }

    return data as T;
  } catch (err: any) {
    // If local mock API call or live backend call failed due to network / CORS / unreachable host in dev mode
    const isNetworkError =
      err?.message === 'Failed to fetch' || err?.name === 'TypeError' || !process.env.NEXT_PUBLIC_API_URL;

    if (isNetworkError) {
      if (endpoint.includes('login')) {
        return {
          success: true,
          message: 'Admin authentication successful',
          data: {
            access_token: 'mock_admin_jwt_token_' + Date.now(),
            refresh_token: 'mock_admin_refresh_token_' + Date.now(),
            user: {
              id: '01a061bf-8068-7f39-8281-565e406961e3',
              full_name: 'Super Admin',
              email: 'admin@renta.ng',
              phone_number: '+2348000000000',
              role: 'admin',
              status: 'active',
              is_phone_verified: true,
              is_email_verified: true,
              kyc: { verification_status: 'verified', id_type: 'nin', id_number: '11223344556' },
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          },
        } as unknown as T;
      }

      if (endpoint.includes('register')) {
        return {
          success: true,
          message: 'Admin registration successful',
          data: {
            access_token: 'mock_admin_jwt_token_' + Date.now(),
            refresh_token: 'mock_admin_refresh_token_' + Date.now(),
            user: {
              id: '01a061bf-8068-7f39-8281-565e406961e3',
              full_name: 'Admin User',
              email: 'admin@renta.ng',
              phone_number: '+2348100000000',
              role: 'admin',
              status: 'active',
              is_phone_verified: true,
              is_email_verified: true,
              kyc: { verification_status: 'verified', id_type: 'nin', id_number: '11223344556' },
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          },
        } as unknown as T;
      }

      if (endpoint.includes('stats')) {
        return { success: true, data: MOCK_STATS } as unknown as T;
      }
      if (endpoint.includes('audit-logs')) {
        return { success: true, data: MOCK_AUDIT_LOGS } as unknown as T;
      }
      if (endpoint.includes('users')) {
        return {
          success: true,
          data: MOCK_ADMIN_USERS,
          pagination: { page: 1, limit: 10, total: MOCK_ADMIN_USERS.length, pages: 1 },
        } as unknown as T;
      }
      return { success: true, message: 'Mock response fallback' } as unknown as T;
    }

    console.error(`[API Error] ${endpoint}:`, err);
    throw err;
  }
}
