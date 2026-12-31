import { NextResponse } from "next/server";
import { authRequest } from "../../../../session";

export async function POST(request: Request) {
  if (request.headers.get("content-type") !== "application/json") {
    return NextResponse.json({ cleared: false }, { status: 415 });
  }

  let confirmed = false;
  try {
    const upstream = await authRequest("logout");
    confirmed = upstream.ok && (await upstream.json())?.success === true;
  } catch {
    // Still end the browser session if FastAPI is unreachable.
  }

  const response = NextResponse.json(
    { cleared: true, confirmed },
    { status: confirmed ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.delete("session_id");
  return response;
}
