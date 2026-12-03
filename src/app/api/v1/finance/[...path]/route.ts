import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_API_URL || "https://api.renta.com.ng/api/v1";
const CACHE_HEADERS = { "Cache-Control": "private, no-store", Vary: "Authorization" };

async function proxyFinanceRequest(req: NextRequest, path: string[]) {
  const pathStr = path ? path.join("/") : "";
  const searchStr = req.nextUrl.search;
  const targetUrl = `${BACKEND_URL.replace(/\/$/, "")}/finance/${pathStr}${searchStr}`;

  const authHeader = req.headers.get("authorization");
  const requestId = req.headers.get("x-request-id");
  const headers: Record<string, string> = {};
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = req.headers.get("content-type") || "application/json";
  }
  if (authHeader) {
    headers["Authorization"] = authHeader;
  }
  if (requestId) {
    headers["X-Request-ID"] = requestId;
  }

  try {
    const bodyText = req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined;
    const res = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyText,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(20_000)]),
    });

    const contentType = res.headers.get("content-type") || "";
    if (res.ok && (contentType.includes("text/csv") || pathStr.endsWith("/export"))) {
      const responseHeaders = new Headers(CACHE_HEADERS);
      responseHeaders.set("Content-Type", contentType || "text/csv; charset=utf-8");
      const disposition = res.headers.get("content-disposition");
      responseHeaders.set(
        "Content-Disposition",
        disposition || 'attachment; filename="taprent-transactions.csv"'
      );
      return new NextResponse(res.body, { status: res.status, headers: responseHeaders });
    }

    const resText = await res.text();
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(resText);
    } catch {
      data = {
        success: res.ok,
        error: res.ok ? undefined : resText || `Upstream HTTP ${res.status} error`,
      };
    }

    return NextResponse.json(data, { status: res.status, headers: CACHE_HEADERS });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Finance Gateway Proxy Error";
    return NextResponse.json({ success: false, error: message }, { status: 502, headers: CACHE_HEADERS });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyFinanceRequest(req, path);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyFinanceRequest(req, path);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyFinanceRequest(req, path);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyFinanceRequest(req, path);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxyFinanceRequest(req, path);
}

