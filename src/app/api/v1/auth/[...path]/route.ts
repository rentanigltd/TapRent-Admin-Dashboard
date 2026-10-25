import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'https://api.renta.com.ng/api/v1';

async function proxyAuthRequest(req: NextRequest, path: string[]) {
  const pathStr = path ? path.join('/') : '';
  const lifecycle = pathStr === 'refresh' || pathStr === 'logout';
  if (lifecycle && (req.method !== 'POST' || req.nextUrl.search)) {
    return NextResponse.json({ success: false, error: 'Use POST with a JSON request body.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }
  const searchStr = req.nextUrl.search;
  const targetUrl = `${BACKEND_URL}/auth/${pathStr}${searchStr}`;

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
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(15_000)]),
    });

    let data = await res.json().catch(() => ({}));
    if (lifecycle && (!res.ok || data?.success === false)) data = { success: false, error: 'The session request could not be completed.' };
    const responseHeaders = new Headers({ 'Cache-Control': 'private, no-store' });
    const retryAfter = res.headers.get('retry-after');
    if (retryAfter) responseHeaders.set('Retry-After', retryAfter);
    // Non-JSON / empty lifecycle success is not a confirmed logout or usable refresh.
    if (lifecycle && res.status === 204) return new NextResponse(null, { status: 204, headers: responseHeaders });
    return NextResponse.json(data, { status: res.status, headers: responseHeaders });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Authentication service is temporarily unavailable.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAuthRequest(req, path);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyAuthRequest(req, path);
}
