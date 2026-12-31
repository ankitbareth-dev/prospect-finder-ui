import { NextRequest, NextResponse } from "next/server";

const origin = process.env.API_ORIGIN || "http://127.0.0.1:8000";

export async function prospectRequest(request: NextRequest, senderId?: string) {
  const session = request.cookies.get("session_id");
  if (!session?.value) return NextResponse.json({}, { status: 401 });

  const headers = new Headers({ Cookie: "session_id=" + encodeURIComponent(session.value) });
  const importing = request.method === "POST";
  const options: RequestInit & { duplex?: "half" } = {
    method: request.method, headers, cache: "no-store", redirect: "error",
    signal: AbortSignal.timeout(importing ? 120000 : 30000),
  };
  if (importing) {
    const type = request.headers.get("content-type");
    if (!type?.startsWith("multipart/form-data;") || !request.body) {
      return NextResponse.json({}, { status: 415 });
    }
    // Preserve the browser's multipart boundary and stream the original file.
    headers.set("Content-Type", type);
    options.body = request.body;
    options.duplex = "half";
  } else if (!senderId || !/^[1-9]\d*$/.test(senderId)) {
    return NextResponse.json({}, { status: 422 });
  }

  const path = importing ? "prospects/import" : "sender-accounts/" + senderId + "/prospects";
  try {
    const upstream = await fetch(new URL("/api/v1/" + path, origin), options);
    const result = await upstream.json().catch(() => null);
    const response = NextResponse.json(
      upstream.ok ? { data: result?.data } : { code: result?.error?.code },
      { status: upstream.status, headers: { "Cache-Control": "private, no-store" } },
    );
    if (upstream.status === 401) response.cookies.delete("session_id");
    return response;
  } catch (error) {
    return NextResponse.json({}, { status: error instanceof Error && error.name === "TimeoutError" ? 504 : 503 });
  }
}
