export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { alertRules } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { z } from "zod";

const alertRuleSchema = z.object({
  name: z.string().min(1),
  type: z.enum([
    "percentage_variance",
    "absolute_variance",
    "financial_exposure",
    "missing_usage",
    "unknown_meter",
    "reconciliation_failure",
    "stripe_connection_failure",
  ]),
  threshold: z.string().min(1),
  channel: z.enum(["email", "slack"]),
  cooldownMinutes: z.number().min(1).max(10080).default(60),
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

    const rules = await getDb().query.alertRules.findMany({
      where: eq(alertRules.organizationId, orgId),
      orderBy: desc(alertRules.createdAt),
    });

    return NextResponse.json({ rules });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list alert rules" } }, { status: 500 });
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
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const parsed = alertRuleSchema.parse(data);

    const [rule] = await getDb().insert(alertRules).values({
      organizationId,
      name: parsed.name,
      type: parsed.type,
      threshold: parsed.threshold,
      channel: parsed.channel,
      cooldownMinutes: parsed.cooldownMinutes,
      enabled: true,
    }).returning();

    return NextResponse.json({ rule }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to create alert rule" } }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { ruleId, organizationId, ...updates } = body;

    if (!ruleId || !organizationId) {
      return NextResponse.json({ error: "ruleId and organizationId are required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const existing = await getDb().query.alertRules.findFirst({
      where: and(
        eq(alertRules.id, ruleId),
        eq(alertRules.organizationId, organizationId)
      ),
    });

    if (!existing) {
      return NextResponse.json({ error: "Alert rule not found" }, { status: 404 });
    }

    const [rule] = await getDb().update(alertRules)
      .set(updates)
      .where(eq(alertRules.id, ruleId))
      .returning();

    return NextResponse.json({ rule });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to update alert rule" } }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const ruleId = searchParams.get("ruleId");
    const organizationId = searchParams.get("organizationId");

    if (!ruleId || !organizationId) {
      return NextResponse.json({ error: "ruleId and organizationId are required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    await getDb().delete(alertRules).where(
      and(
        eq(alertRules.id, ruleId),
        eq(alertRules.organizationId, organizationId)
      )
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to delete alert rule" } }, { status: 500 });
  }
}