import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_API_URL || "https://api.usetaprent.com/api/v1";
const CACHE_HEADERS = { "Cache-Control": "private, no-store", Vary: "Authorization" };

async function proxyDocumentsRequest(req: NextRequest, path: string[]) {
  const pathStr = path ? path.join("/") : "";
  const searchStr = req.nextUrl.search;
  const targetUrl = `${BACKEND_URL.replace(/\/$/, "")}/documents/${pathStr}${searchStr}`;

  const authHeader = req.headers.get("authorization");
  const acceptHeader = req.headers.get("accept");
  const requestId = req.headers.get("x-request-id");
  const headers: Record<string, string> = {};
  if (authHeader) headers["Authorization"] = authHeader;
  if (acceptHeader) headers["Accept"] = acceptHeader;
  if (requestId) headers["X-Request-ID"] = requestId;

  try {
    const res = await fetch(targetUrl, {
      method: req.method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(20_000)]),
    });

    const contentType = res.headers.get("content-type") || "text/html; charset=utf-8";
    const bodyBuffer = await res.arrayBuffer();

    return new NextResponse(bodyBuffer, {
      status: res.status,
      headers: {
        ...CACHE_HEADERS,
        "Content-Type": contentType,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Documents Gateway Proxy Error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 502, headers: CACHE_HEADERS }
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyDocumentsRequest(req, path);
}

