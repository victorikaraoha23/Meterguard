export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSessionToken, setSessionCookie, clearSessionCookie, getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const user = await getDb().query.users.findFirst({ where: eq(users.email, data.email) });
    if (!user) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid email or password" } }, { status: 401 });
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid email or password" } }, { status: 401 });
    }

    const token = createSessionToken({ userId: user.id, email: user.email });
    const res = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
      emailVerified: user.emailVerified,
    });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Login failed" } }, { status: 400 });
  }
}

export async function GET(req: Request) {
  const token = getSessionTokenFromRequest(req);
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const session = verifySessionToken(token);
  if (!session) {
    const res = NextResponse.json({ authenticated: false }, { status: 401 });
    clearSessionCookie(res);
    return res;
  }

  const user = await getDb().query.users.findFirst({ where: eq(users.id, session.userId) });
  if (!user) {
    const res = NextResponse.json({ authenticated: false }, { status: 401 });
    clearSessionCookie(res);
    return res;
  }

  return NextResponse.json({
    authenticated: true,
    user: { id: user.id, email: user.email, name: user.name },
    emailVerified: user.emailVerified,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}