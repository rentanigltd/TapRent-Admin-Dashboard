import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_API_URL || "https://api.usetaprent.com/api/v1";

export async function GET(req: NextRequest) {
  const targetUrl = `${BACKEND_URL}/app-version`;
  const requestId = req.headers.get("x-request-id");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (requestId) {
    headers["X-Request-ID"] = requestId;
  }

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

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

    return NextResponse.json(data, { status: res.status });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "App Version Gateway Proxy Error";
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}
