import { NextRequest, NextResponse } from 'next/server';

const MOCK_ADMIN_USER = {
  id: '01a061bf-8068-7f39-8281-565e406961e3',
  full_name: 'Super Admin',
  email: 'admin@renta.ng',
  phone_number: '+2348000000000',
  role: 'admin',
  status: 'active',
  is_phone_verified: true,
  is_email_verified: true,
  kyc: {
    verification_status: 'verified',
    id_type: 'nin',
    id_number: '11223344556',
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathStr = resolvedParams.path ? resolvedParams.path.join('/') : '';
  const body = await req.json().catch(() => ({}));

  if (pathStr === 'login') {
    const email = body.email || 'admin@renta.ng';
    return NextResponse.json({
      success: true,
      message: 'Admin authentication successful',
      data: {
        access_token: 'mock_admin_jwt_token_' + Date.now(),
        refresh_token: 'mock_admin_refresh_token_' + Date.now(),
        user: {
          ...MOCK_ADMIN_USER,
          email,
        },
      },
    });
  }

  if (pathStr === 'register') {
    return NextResponse.json({
      success: true,
      message: 'Admin account created successfully',
      data: {
        access_token: 'mock_admin_jwt_token_' + Date.now(),
        refresh_token: 'mock_admin_refresh_token_' + Date.now(),
        user: {
          ...MOCK_ADMIN_USER,
          full_name: body.full_name || 'New Admin',
          email: body.email || 'new.admin@renta.ng',
          phone_number: body.phone_number || '+2348100000000',
          role: body.role || 'admin',
        },
      },
    });
  }

  return NextResponse.json({
    success: true,
    message: `Auth endpoint ${pathStr} processed`,
    data: body,
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathStr = resolvedParams.path ? resolvedParams.path.join('/') : '';

  if (pathStr === 'me') {
    return NextResponse.json({
      success: true,
      data: MOCK_ADMIN_USER,
    });
  }

  return NextResponse.json({ success: true, message: `Auth GET ${pathStr} processed` });
}
