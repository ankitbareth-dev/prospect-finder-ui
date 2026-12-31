export const fields = {
  email: "Email",
  first_name: "First name",
  last_name: "Last name",
  company_name: "Company",
  job_title: "Job title",
  website: "Website",
  country: "Country",
  industry: "Industry",
  linkedin_url: "LinkedIn URL",
};

export type Prospect = Record<keyof typeof fields, string | null> & {
  id: number;
  sender_account_id: number;
  email: string;
  source: string;
  created_at: string;
};

export type Summary = { total: number; imported: number; duplicate: number; invalid: number };

export async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch("/api/v1" + path, { ...options, cache: "no-store" })
    .catch(() => {
      throw new Error(options.body
        ? "Import could not be confirmed. Check your connection and refresh the list before retrying."
        : "Could not load prospects. Check your connection and try again.");
    });
  if (response.status === 401) {
    window.location.replace("/login");
    throw new Error("Your session expired. Please sign in again.");
  }
  const result = await response.json().catch(() => null);
  if (response.ok && result?.data != null) return result.data;

  switch (result?.code) {
    case "INVALID_CSV": throw new Error("Check your CSV for broken quotes, invalid headers or non-UTF-8 text.");
    case "INVALID_MAPPING": throw new Error("Map Email and choose each destination field only once.");
    case "MISSING_COLUMNS": throw new Error("A mapped column was not found. Check the headers and delimiter.");
  }
  if (response.status === 404) throw new Error("Sender not found. Reload the page to update your accounts.");
  if (response.status === 413) throw new Error("This file is too large for the server. Try a smaller file.");
  if (response.status === 422) throw new Error("Check the CSV file, sender and mapping.");
  throw new Error(options.body
    ? "Import could not be confirmed. Refresh the list before retrying."
    : "Prospects are temporarily unavailable. Try again.");
}
