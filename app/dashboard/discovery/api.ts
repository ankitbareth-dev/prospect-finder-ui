export type Job = {
  id: number;
  status: "pending" | "running" | "completed" | "partially_completed" | "failed";
  discovered_count: number;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

export const contacts = {
  first_name: "First name", last_name: "Last name", email: "Email", company_name: "Company",
  job_title: "Job title", website: "Website", country: "Country", industry: "Industry", linkedin_url: "LinkedIn",
};
export const contactKeys = Object.keys(contacts) as (keyof typeof contacts)[];


export type Lead = Record<keyof typeof contacts, string | null> & {
  id: number;
  discovery_job_id: number;
  status: "pending" | "approved" | "rejected";
  service_category: string;
  requirement: string;
  opportunity_type: string;
  opportunity_date: string | null;
  source_urls: string[];
};

const errors: Record<string, string> = {
  SOURCE_EXISTS: "This URL is already saved.",
  SOURCE_NOT_FOUND: "Source no longer exists. Close this dialog and refresh the sources.",
  JOB_ACTIVE: "A search is already in progress.",
  DISCOVERY_NOT_CONFIGURED: "Discovery needs to be configured on the server.",
  JOB_NOT_FOUND: "Search not found. Refresh the job history.",
  EXCLUDED_OPPORTUNITY: "This selection includes tender, contract or freelance work. Remove excluded opportunities before saving.",
  INVALID_EDIT: "Check the email, URLs and required details.",
  EMAIL_REQUIRED: "Add an email to every selected prospect first.",
  DUPLICATE_SELECTION: "Select each prospect only once.",
  ALREADY_REVIEWED: "A prospect was already reviewed. Refresh the queue.",
  DUPLICATE_PROSPECT: "A selected email already exists for this account. Check your selection.",
  LEAD_NOT_FOUND: "Prospect not found. Refresh the queue.",
  SENDER_NOT_FOUND: "Account not found. Choose another account.",
};

export async function discovery<T>(path: string, method = "GET", data?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch("/api/v1/discovery/" + path, {
    method, signal, cache: "no-store",
    headers: method === "GET" ? undefined : { "Content-Type": "application/json" },
    body: data && JSON.stringify(data),
  });
  if (response.status === 401) {
    window.location.replace("/login");
    throw new Error("Session expired. Sign in again.");
  }
  const result = await response.json().catch(() => null);
  if (response.status === 422 && path.startsWith("sources")) {
    throw new Error("Enter a public HTTP or HTTPS URL without login details.");
  }
  if (!response.ok || (result?.data == null && !(method === "DELETE" && result?.data === null))) {
    throw new Error(errors[result?.code] ?? (
      response.status === 422 ? "Check the submitted fields, email and website addresses." :
      response.status === 429 ? "Too many requests. Wait a moment and retry." :
      "Could not confirm the result. Refresh before retrying."
    ));
  }
  return result.data;
}
