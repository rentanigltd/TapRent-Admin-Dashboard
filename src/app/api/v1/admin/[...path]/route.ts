import { NextRequest, NextResponse } from 'next/server';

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

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathStr = resolvedParams.path ? resolvedParams.path.join('/') : '';
  const searchParams = req.nextUrl.searchParams;

  if (pathStr === 'users') {
    const role = searchParams.get('role');
    const search = searchParams.get('search')?.toLowerCase();

    let filtered = MOCK_ADMIN_USERS;
    if (role) {
      filtered = filtered.filter((u) => u.role === role);
    }
    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.full_name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.phone_number.includes(search)
      );
    }

    return NextResponse.json({
      success: true,
      data: filtered,
      pagination: {
        page: 1,
        limit: filtered.length,
        total: filtered.length,
        pages: 1,
      },
    });
  }

  if (pathStr.startsWith('users/')) {
    const userId = pathStr.split('/')[1];
    const user = MOCK_ADMIN_USERS.find((u) => u.id === userId) || MOCK_ADMIN_USERS[0];
    return NextResponse.json({
      success: true,
      data: user,
    });
  }

  if (pathStr === 'audit-logs') {
    return NextResponse.json({
      success: true,
      data: MOCK_AUDIT_LOGS,
    });
  }

  if (pathStr === 'stats') {
    return NextResponse.json({
      success: true,
      data: MOCK_STATS,
    });
  }

  return NextResponse.json({ success: true, message: `Admin route GET ${pathStr} processed` });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathStr = resolvedParams.path ? resolvedParams.path.join('/') : '';
  const body = await req.json().catch(() => ({}));

  if (pathStr.includes('/verify')) {
    const userId = pathStr.split('/')[1];
    return NextResponse.json({
      success: true,
      message: `User ${userId} verification status updated to ${body.status || 'approved'}`,
      data: { id: userId, verification_status: body.status || 'approved' },
    });
  }

  return NextResponse.json({
    success: true,
    message: `Admin POST ${pathStr} success`,
    data: body,
  });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathStr = resolvedParams.path ? resolvedParams.path.join('/') : '';
  const body = await req.json().catch(() => ({}));

  return NextResponse.json({
    success: true,
    message: `Admin PATCH ${pathStr} updated successfully`,
    data: body,
  });
}
