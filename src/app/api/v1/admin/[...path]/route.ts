import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'https://api.renta.com.ng/api/v1';

async function proxyAdminRequest(req: NextRequest, path: string[]) {
  const pathStr = path ? path.join('/') : '';
  const searchStr = req.nextUrl.search;
  const targetUrl = `${BACKEND_URL}/admin/${pathStr}${searchStr}`;

  const authHeader = req.headers.get('authorization');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  try {
    const bodyText = req.method !== 'GET' && req.method !== 'HEAD' ? await req.text() : undefined;
    const res = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyText,
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Admin API Proxy Gateway Error' },
      { status: 502 }
    );
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAdminRequest(req, path);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAdminRequest(req, path);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAdminRequest(req, path);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAdminRequest(req, path);
}
