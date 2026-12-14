export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { organizations } from "@/lib/db/schema";
import { organizationMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";

export async function GET(req: Request) {
  const token = getSessionTokenFromRequest(req);
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const members = await getDb().query.organizationMembers.findMany({
    where: eq(organizationMembers.userId, session.userId),
    with: { organization: true },
  });

  return NextResponse.json({
    organizations: members.map((m) => {
      const org = (Array.isArray(m.organization) ? m.organization[0] : m.organization) as { id: string; name: string; slug: string } | null;
      if (!org) return null;
      return {
        id: org.id,
        name: org.name,
        slug: org.slug,
        role: m.role,
      };
    }).filter(Boolean),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Organization name is required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const session = verifySessionToken(token);
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

    const [org] = await getDb().insert(organizations).values({ name, slug }).returning();
    await getDb().insert(organizationMembers).values({
      organizationId: org.id,
      userId: session.userId,
      role: "owner",
    });

    return NextResponse.json({ organization: { id: org.id, name: org.name, slug: org.slug, role: "owner" } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to create organization" } }, { status: 400 });
  }
}