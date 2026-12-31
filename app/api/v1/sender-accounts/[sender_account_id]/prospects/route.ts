import type { NextRequest } from "next/server";
import { prospectRequest } from "../../../prospects/proxy";

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/v1/sender-accounts/[sender_account_id]/prospects">,
) {
  const { sender_account_id } = await context.params;
  return prospectRequest(request, sender_account_id);
}
