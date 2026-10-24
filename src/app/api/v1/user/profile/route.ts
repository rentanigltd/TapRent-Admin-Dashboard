import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_API_URL || 'https://api.renta.com.ng/api/v1';
const CACHE_HEADERS = { 'Cache-Control': 'private, no-store', Vary: 'Authorization' };

/** Read-only identity proxy. Upstream verifies the bearer token. */
export async function GET(req: NextRequest) {
  const authorization = req.headers.get('authorization');
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    return NextResponse.json({ success: false, error: 'An access token is required.' }, { status: 401, headers: CACHE_HEADERS });
  }
  try {
    const upstream = await fetch(`${BACKEND_URL.replace(/\/$/, '')}/user/profile`, {
      method: 'GET',
      headers: { Authorization: authorization, Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(15_000)]),
    });
    const headers = new Headers(CACHE_HEADERS);
    const contentType = upstream.headers.get('content-type');
    if (contentType) headers.set('Content-Type', contentType);
    const retryAfter = upstream.headers.get('retry-after');
    if (retryAfter) headers.set('Retry-After', retryAfter);
    return new NextResponse(upstream.body, { status: upstream.status, headers });
  } catch {
    return NextResponse.json({ success: false, error: 'Session validation is temporarily unavailable.' }, { status: 502, headers: CACHE_HEADERS });
  }
}
