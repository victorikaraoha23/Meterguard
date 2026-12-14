export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await req.json();
    return NextResponse.json({
      success: true,
      sessionId: "cs_test_" + Math.random().toString(36).substring(2),
      url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/billing/success`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "checkout_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
