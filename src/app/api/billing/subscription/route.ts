export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function GET(_req: Request) {
  return NextResponse.json({
    subscription: {
      id: "sub_demo",
      status: "active",
      plan: "free",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  });
}
