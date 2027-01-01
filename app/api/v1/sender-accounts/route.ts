import type { NextRequest } from "next/server";
import { senders } from "./proxy";

function accounts(request: NextRequest) {
  return senders(request);
}

export { accounts as GET, accounts as POST };
