export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { organizations } from "@/lib/db/schema";
import { organizationMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import { generateToken } from "@/lib/encryption";

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
  organizationName: z.string().min(1, "Organization name is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = await getDb().query.users.findFirst({ where: eq(users.email, data.email) });
    if (existing) {
      return NextResponse.json({ error: { code: "CONFLICT", message: "An account with this email already exists" } }, { status: 409 });
    }

    const emailVerificationToken = generateToken();
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const passwordHash = await hashPassword(data.password);

    const [user] = await getDb().insert(users).values({
      email: data.email,
      passwordHash,
      name: data.name,
      emailVerificationToken,
      emailVerificationExpires,
    }).returning();

    const slug = data.organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const [createdOrg] = await getDb().insert(organizations).values({
      name: data.organizationName,
      slug,
    }).returning();

    await getDb().insert(organizationMembers).values({
      organizationId: createdOrg.id,
      userId: user.id,
      role: "owner",
    });

    const token = createSessionToken({ userId: user.id, email: user.email });
    const res = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
      organization: { id: createdOrg.id, name: createdOrg.name, slug: createdOrg.slug },
      requiresEmailVerification: true,
    });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Registration failed" } }, { status: 400 });
  }
}