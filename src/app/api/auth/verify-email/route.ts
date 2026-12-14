export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { verifySessionToken, getSessionTokenFromRequest } from "@/lib/auth";

const verifySchema = z.object({
  token: z.string().min(1, "Verification token is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = verifySchema.parse(body);

    const user = await getDb().query.users.findFirst({
      where: eq(users.emailVerificationToken, data.token),
    });

    if (!user) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid or expired verification token" } }, { status: 400 });
    }

    if (user.emailVerificationExpires && new Date(user.emailVerificationExpires) < new Date()) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Verification token has expired" } }, { status: 400 });
    }

    await getDb().update(users)
      .set({ emailVerified: true, emailVerificationToken: null, emailVerificationExpires: null })
      .where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, message: "Email verified successfully" });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Verification failed" } }, { status: 400 });
  }
}

export async function GET(req: Request) {
  const token = getSessionTokenFromRequest(req);
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const user = await getDb().query.users.findFirst({ where: eq(users.id, session.userId) });
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: { id: user.id, email: user.email, name: user.name, emailVerified: user.emailVerified },
  });
}