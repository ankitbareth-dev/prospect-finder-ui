import type { NextRequest } from "next/server";
import { senders } from "../proxy";

export function GET(request: NextRequest) {
  return senders(request, "/countries");
}
