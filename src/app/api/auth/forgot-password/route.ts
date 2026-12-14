export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function POST(_req: Request) {
  try {
    await _req.json();
    return NextResponse.json({ success: true, message: "Password reset email sent if account exists" });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "forgot_password_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
