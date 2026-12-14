export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateToken } from "@/lib/encryption";

const forgotSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = forgotSchema.parse(body);

    const user = await getDb().query.users.findFirst({ where: eq(users.email, data.email) });
    if (!user) {
      // Don't reveal whether email exists
      return NextResponse.json({ ok: true, message: "If an account exists, a reset link has been sent" });
    }

    const resetToken = generateToken();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await getDb().update(users)
      .set({ passwordResetToken: resetToken, passwordResetExpires: resetExpires })
      .where(eq(users.id, user.id));

    // TODO: Send password reset email via Resend
    // await sendPasswordResetEmail(data.email, resetToken);

    return NextResponse.json({ ok: true, message: "If an account exists, a reset link has been sent" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message ?? "Request failed" }, { status: 400 });
  }
}

const resetSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const data = resetSchema.parse(body);

    const user = await getDb().query.users.findFirst({
      where: eq(users.passwordResetToken, data.token),
    });

    if (!user) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid or expired reset token" } }, { status: 400 });
    }

    if (user.passwordResetExpires && new Date(user.passwordResetExpires) < new Date()) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Reset token has expired" } }, { status: 400 });
    }

    const { hashPassword } = await import("@/lib/auth");
    const passwordHash = await hashPassword(data.password);

    await getDb().update(users)
      .set({ passwordHash, passwordResetToken: null, passwordResetExpires: null })
      .where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, message: "Password reset successfully" });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Reset failed" } }, { status: 400 });
  }
}