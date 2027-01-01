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

export async function senders(request: NextRequest, suffix = "") {
  const token = request.cookies.get("session_id")?.value;
  if (!token) return reply(401);

  const adding = request.method === "POST";
  const editing = request.method === "PATCH";
  const headers = new Headers({ Cookie: "session_id=" + encodeURIComponent(token) });
  let body: string | undefined;
  if (adding || editing) {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return reply(415);
    }
    try {
      const { email, display_name, app_password, country } = await request.json();
      if (typeof country !== "string" || !country.trim()) return reply(422, null, "INVALID_COUNTRY");
      body = JSON.stringify(editing ? { country } : { email, display_name, app_password, country });
    } catch {
      return reply(422);
    }
    headers.set("Content-Type", "application/json");
  }

  try {
    const upstream = await fetch(new URL("/api/v1/sender-accounts" + suffix, origin), {
      method: request.method, headers, body, cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(adding ? 60000 : 12000),
    });
    const result = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      if (editing && upstream.status === 422) return reply(422, null, "INVALID_COUNTRY");
      const code = result?.error?.code;
      const known = ["SMTP_AUTH_FAILED", "SMTP_TIMEOUT", "SMTP_VERIFICATION_FAILED",
        "SENDER_NOT_CONFIGURED", "SENDER_ALREADY_EXISTS"];
      return reply(upstream.status, null, known.includes(code) ? code : undefined);
    }
    if (result?.success !== true) return reply(502);
    if (suffix === "/countries") {
      const options = result.data;
      if (!Array.isArray(options) || !options.length ||
          !options.every(item => typeof item === "string" && item.trim())) return reply(502);
      return reply(200, options);
    }
    const data = adding || editing ? publicSender(result.data) : result.data.map(publicSender);
    return reply(upstream.status, data);
  } catch (error) {
    return reply(error instanceof Error && error.name === "TimeoutError" ? 504 : 503);
  }
}
