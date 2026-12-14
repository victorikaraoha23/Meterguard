export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { stripeMeters } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");
    const environment = (searchParams.get("environment") || "test") as "test" | "live";

    if (!orgId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const meters = await getDb().query.stripeMeters.findMany({
      where: and(eq(stripeMeters.organizationId, orgId), eq(stripeMeters.environment, environment)),
      orderBy: [asc(stripeMeters.displayName)],
    });

    return NextResponse.json({ meters, environment });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list meters" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, environment } = body;

    if (!organizationId || !environment) {
      return NextResponse.json({ error: "organizationId and environment are required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const { stripeConnections } = await import("@/lib/db/schema");
    const conn = await getDb().query.stripeConnections.findFirst({
      where: and(eq(stripeConnections.organizationId, organizationId), eq(stripeConnections.environment, environment as "test" | "live")),
    });

    if (!conn) {
      return NextResponse.json({ error: "Stripe not connected for this environment" }, { status: 400 });
    }

    const { decrypt } = await import("@/lib/encryption");
    const secretKey = decrypt(conn.encryptedStripeKey);
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secretKey, { apiVersion: "2026-12-12" as any });

    const discovered: any[] = [];
    let hasMore = true;
    let cursor: string | undefined;

    while (hasMore) {
      const response = await stripe.billing.meters.list({ limit: 100, starting_after: cursor });
      discovered.push(...response.data);
      cursor = response.has_more ? response.data[response.data.length - 1]?.id : undefined;
      hasMore = response.has_more && !!cursor;
    }

    const { upsertStripeMeter } = await import("@/lib/db/queries");

    const results = await Promise.all(discovered.map((meter) => {
      const isSupported = meter.aggregation_formula && ["sum", "count", "last"].includes(meter.aggregation_formula);
      return upsertStripeMeter(organizationId, {
        stripeMeterId: meter.id,
        displayName: meter.display_name || meter.id,
        eventName: meter.event_name || "",
        status: meter.status,
        aggregationFormula: meter.aggregation_formula as any,
        customerMapping: JSON.stringify(meter.customer_mapping ?? null),
        valueSettings: JSON.stringify(meter.value_settings ?? null),
        eventTimeWindow: JSON.stringify(meter.event_time_window ?? null),
        createdAtStripe: meter.created ? new Date(meter.created * 1000) : undefined,
        updatedAtStripe: meter.updated ? new Date(meter.updated * 1000) : undefined,
        environment: environment as "test" | "live",
        isSupported,
        unsupportedReason: isSupported ? undefined : `Unsupported aggregation formula: ${meter.aggregation_formula}`,
      });
    }));

    await getDb().query.stripeConnections; // ensure connection referenced
    const { updateStripeSync } = await import("@/lib/db/queries");
    await updateStripeSync(organizationId, environment as "test" | "live");

    return NextResponse.json({
      ok: true,
      synced: results.length,
      meters: results.map((r: any) => r[0]),
      environment,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Meter sync failed" } }, { status: 500 });
  }
}