import { NextResponse, type NextRequest } from "next/server";
import { senders } from "../../proxy";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/v1/sender-accounts/[sender_account_id]/country">,
) {
  const { sender_account_id: id } = await context.params;
  if (!/^[1-9][0-9]*$/.test(id)) return NextResponse.json({}, { status: 422 });
  return senders(request, "/" + id + "/country");
}
