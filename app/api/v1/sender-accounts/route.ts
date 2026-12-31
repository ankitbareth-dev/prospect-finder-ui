import { NextRequest, NextResponse } from "next/server";
import { publicSender } from "../../../dashboard/accounts/sender";

const origin = process.env.API_ORIGIN || "http://127.0.0.1:8000";

function reply(status: number, data: unknown = null, code?: string) {
  const response = NextResponse.json({ data, code }, {
    status, headers: { "Cache-Control": "private, no-store" },
  });
  if (status === 401) response.cookies.delete("session_id");
  return response;
}

async function senders(request: NextRequest) {
  const token = request.cookies.get("session_id")?.value;
  if (!token) return reply(401);

  const adding = request.method === "POST";
  const headers = new Headers({ Cookie: "session_id=" + encodeURIComponent(token) });
  let body: string | undefined;
  if (adding) {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return reply(415);
    }
    try {
      const { email, display_name, app_password } = await request.json();
      body = JSON.stringify({ email, display_name, app_password });
    } catch {
      return reply(422);
    }
    headers.set("Content-Type", "application/json");
  }

  try {
    const upstream = await fetch(new URL("/api/v1/sender-accounts", origin), {
      method: request.method, headers, body, cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(adding ? 60000 : 12000),
    });
    const result = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const code = result?.error?.code;
      const known = ["SMTP_AUTH_FAILED", "SMTP_TIMEOUT", "SMTP_VERIFICATION_FAILED",
        "SENDER_NOT_CONFIGURED", "SENDER_ALREADY_EXISTS"];
      return reply(upstream.status, null, known.includes(code) ? code : undefined);
    }
    if (result?.success !== true) return reply(502);
    const data = adding ? publicSender(result.data) : result.data.map(publicSender);
    return reply(upstream.status, data);
  } catch (error) {
    return reply(error instanceof Error && error.name === "TimeoutError" ? 504 : 503);
  }
}

export { senders as GET, senders as POST };
