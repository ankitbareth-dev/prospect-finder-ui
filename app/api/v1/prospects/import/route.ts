import type { NextRequest } from "next/server";
import { prospectRequest } from "../proxy";

export function POST(request: NextRequest) {
  return prospectRequest(request);
}
