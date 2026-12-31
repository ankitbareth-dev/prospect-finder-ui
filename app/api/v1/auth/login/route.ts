import { authRequest } from "../../../../session";

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ success: false }, { status: 415 });
  }

  try {
    const upstream = await authRequest("login", await request.text());
    const headers = new Headers({ "Cache-Control": "no-store" });
    const retry = upstream.headers.get("retry-after");
    if (retry) headers.set("Retry-After", retry);

    if (!upstream.ok) {
      return Response.json({ success: false }, { status: upstream.status, headers });
    }

    const session = upstream.headers.getSetCookie().find((cookie) =>
      cookie.startsWith("session_id="),
    );
    if (!session || (await upstream.json())?.success !== true) {
      return Response.json({ success: false }, { status: 502 });
    }
    headers.set("Set-Cookie", session);
    return Response.json({ success: true }, { headers });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return Response.json({ success: false }, { status: timeout ? 504 : 503 });
  }
}
