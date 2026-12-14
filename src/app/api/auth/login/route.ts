export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionToken, createSessionCookie } from "@/lib/auth/session";
import { getDb } from "@/lib/db";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const db = getDb();
    if (!db) {
      return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
    }

    const [user] = (await db.select().from(require("@/lib/db/schema").members).where(require("drizzle-orm").eq(require("@/lib/db/schema").members.userEmail, data.email)).limit(1)) as any[];
    if (!user) {
      return NextResponse.json({ error: { code: "invalid_credentials", message: "Invalid email or password" } }, { status: 401 });
    }

    const token = createSessionToken({
      userId: user.userId,
      organizationId: user.organizationId,
      email: user.userEmail,
      role: user.role,
    });

    const response = NextResponse.json({ success: true, user: { id: user.id, email: user.userEmail, role: user.role } });
    response.headers.set("Set-Cookie", createSessionCookie(token));
    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "login_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
