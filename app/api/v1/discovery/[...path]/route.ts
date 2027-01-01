import { NextRequest, NextResponse } from "next/server";

const routes = new Map([
  ["GET", /^(jobs(\/[1-9]\d*)?|prospects|sources)$/],
  ["POST", /^(jobs|sources|prospects\/(bulk-approve|[1-9]\d*\/(approve|reject)))$/],
  ["PATCH", /^(prospects|sources)\/[1-9]\d*$/],
  ["DELETE", /^sources\/[1-9]\d*$/],
]);

async function handle(request: NextRequest, context: RouteContext<"/api/v1/discovery/[...path]">) {
  const session = request.cookies.get("session_id");
  if (!session?.value) return NextResponse.json({}, { status: 401 });

  const path = (await context.params).path.join("/");
  const { method } = request;
  if (!routes.get(method)?.test(path)) return NextResponse.json({}, { status: 404 });

  const url = new URL("/api/v1/discovery/" + path, process.env.API_ORIGIN || "http://127.0.0.1:8000");
  const headers = new Headers({ Cookie: "session_id=" + encodeURIComponent(session.value) });
  let body: string | undefined;
  if (path === "prospects") {
    for (const key of ["status", "job_id"]) {
      const value = request.nextUrl.searchParams.get(key);
      if (value) url.searchParams.set(key, value);
    }
  }
  if (method !== "GET") {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return NextResponse.json({}, { status: 415 });
    }
    if (path === "sources" || method === "PATCH" || path.endsWith("approve")) {
      headers.set("Content-Type", "application/json");
      body = await request.text();
    }
  }

  try {
    const upstream = await fetch(url, {
      method, body, headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(30000),
    });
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

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
