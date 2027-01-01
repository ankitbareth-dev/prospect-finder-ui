import type { Sender } from "./sender";

const endpoint = "/api/v1/sender-accounts";

function errorMessage(status: number, code?: string) {
  if (code === "INVALID_COUNTRY") return "Choose a country from the list.";
  if (status === 404) return "Account not found. Refresh the account list.";
  if (status === 409) return "This Gmail account has already been added.";
  if (code === "SMTP_AUTH_FAILED") return "Gmail rejected the credentials. Check the address and use a Google App Password.";
  if (code === "SENDER_NOT_CONFIGURED") return "Sender setup is incomplete. Check the server's SMTP and encryption settings.";
  if (code === "SMTP_VERIFICATION_FAILED") return "Gmail verification failed. Check the sender and test recipient before trying again.";
  if (status === 422) return "Check the display name, Gmail address, country and 16-character App Password.";
  if (status === 429) return "Too many requests. Wait a moment before trying again.";
  if (status === 504) return "The request timed out. Refresh the account list before retrying.";
  return "The accounts service is unavailable. Please try again later.";
}

export async function accountsRequest(
  signal: AbortSignal,
  details?: Pick<Sender, "display_name" | "email"> & { app_password: string; country: string },
): Promise<Sender[]> {
  const response = await fetch(endpoint, {
    method: details ? "POST" : "GET",
    headers: details ? { "Content-Type": "application/json" } : undefined,
    body: details ? JSON.stringify(details) : undefined,
    cache: "no-store",
    signal,
  });
  const data = await readResult<Sender | Sender[]>(response);
  return Array.isArray(data) ? data : [data];
}

async function readResult<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    window.location.replace("/login");
    throw new Error("Your session expired. Please sign in again.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.data) throw new Error(errorMessage(response.status, result?.code));
  return result.data;
}

export async function countriesRequest(signal: AbortSignal) {
  return readResult<string[]>(await fetch(endpoint + "/countries", { signal, cache: "no-store" }));
}

export async function updateCountry(id: number, country: string) {
  return readResult<Sender>(await fetch(endpoint + "/" + id + "/country", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ country }),
    signal: AbortSignal.timeout(16000),
  }));
}

export function requestError(error: unknown) {
  if (error instanceof DOMException && error.name === "TimeoutError") return errorMessage(504);
  if (error instanceof TypeError) return "Could not connect. Check your network and try again.";
  return error instanceof Error ? error.message : "Unable to complete the request.";
}
