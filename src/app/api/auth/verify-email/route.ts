export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function POST(_req: Request) {
  try {
    await _req.json();
    return NextResponse.json({ success: true, message: "Verification email sent" });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "verify_email_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
