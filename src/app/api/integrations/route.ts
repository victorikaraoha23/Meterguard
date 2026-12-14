export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { notificationIntegrations } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { z } from "zod";

const integrationSchema = z.object({
  type: z.string(),
  webhookUrl: z.string().url().optional(),
});

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");

    if (!orgId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const integrations = await getDb().query.notificationIntegrations.findMany({
      where: eq(notificationIntegrations.organizationId, orgId),
    });

    return NextResponse.json({ integrations });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, ...data } = body;

    if (!organizationId) {
      return NextResponse.json({ error: "organizationId is required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    const parsed = integrationSchema.parse(data);

    // Check if integration of this type already exists
    const existing = await getDb().query.notificationIntegrations.findFirst({
      where: and(
        eq(notificationIntegrations.organizationId, organizationId),
        eq(notificationIntegrations.type, parsed.type)
      ),
    });

    if (existing) {
      // Update existing
      const [integration] = await getDb().update(notificationIntegrations)
        .set({
          webhookUrl: parsed.webhookUrl ?? null,
          enabled: true,
        })
        .where(eq(notificationIntegrations.id, existing.id))
        .returning();
      return NextResponse.json({ integration });
    }

    // Create new
    const [integration] = await getDb().insert(notificationIntegrations).values({
      organizationId,
      type: parsed.type,
      webhookUrl: parsed.webhookUrl ?? null,
      enabled: true,
    }).returning();

    return NextResponse.json({ integration }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const integrationType = searchParams.get("type");
    const organizationId = searchParams.get("organizationId");

    if (!integrationType || !organizationId) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "type and organizationId are required" } }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    await getDb().delete(notificationIntegrations).where(
      and(
        eq(notificationIntegrations.organizationId, organizationId),
        eq(notificationIntegrations.type, integrationType)
      )
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message } }, { status: 500 });
  }
}