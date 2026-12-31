import { cookies } from "next/headers";

const origin = process.env.API_ORIGIN || "http://127.0.0.1:8000";

export async function authRequest(path: "login" | "check" | "logout", body?: string) {
  const session = (await cookies()).get("session_id");
  const headers = new Headers();
  if (session) headers.set("Cookie", "session_id=" + encodeURIComponent(session.value));
  if (body) headers.set("Content-Type", "application/json");

  return fetch(new URL("/api/v1/auth/" + path, origin), {
    method: path === "check" ? "GET" : "POST",
    headers,
    body,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
}

export async function sessionStatus() {
  if (!(await cookies()).get("session_id")?.value) return "guest";

  try {
    const response = await authRequest("check");
    if (response.status === 401) return "guest";
    if (!response.ok) return "unavailable";
    const body = await response.json();
    if (body?.success !== true || typeof body.data?.authenticated !== "boolean") {
      return "unavailable";
    }
    return body.data.authenticated ? "authenticated" : "guest";
  } catch {
    return "unavailable";
  }
}

export function SessionError() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <p role="alert">We couldn&apos;t verify your session. Please try again.</p>
      <form method="get">
        <button className="btn btn-primary" type="submit">Try again</button>
      </form>
    </main>
  );
}
