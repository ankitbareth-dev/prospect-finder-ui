export type Sender = {
  id: number;
  display_name: string;
  email: string;
  country: string | null;
  is_active: boolean;
  verified_at: string;
  created_at: string;
};

// Only these fields may cross from FastAPI to the browser.
export function publicSender(row: Sender): Sender {
  const { id, display_name, email, country = null, is_active, verified_at, created_at } = row;
  if (
    (country !== null && typeof country !== "string") ||
    !Number.isInteger(id) || typeof email !== "string" ||
    typeof display_name !== "string" || typeof is_active !== "boolean" ||
    !Number.isFinite(Date.parse(verified_at)) || !Number.isFinite(Date.parse(created_at))
  ) throw new Error("Invalid sender response");
  return { id, display_name, email, country, is_active, verified_at, created_at };
}
