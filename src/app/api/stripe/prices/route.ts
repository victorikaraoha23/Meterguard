export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { stripePrices } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { decrypt } from "@/lib/encryption";
import { stripeDiscovery } from "@/lib/stripe/discovery";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");
    const environment = (searchParams.get("environment") || "test") as "test" | "live";

    if (!orgId)    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId is required" } }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member)    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a member" } }, { status: 403 });

    const prices = await getDb().query.stripePrices.findMany({
      where: and(
        eq(stripePrices.organizationId, orgId),
        eq(stripePrices.environment, environment)
      ),
    });

    return NextResponse.json({ prices, environment });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list prices" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, environment } = body;

    if (!organizationId || !environment) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId and environment are required" } }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    const { stripeConnections } = await import("@/lib/db/schema");
    const conn = await getDb().query.stripeConnections.findFirst({
      where: and(
        eq(stripeConnections.organizationId, organizationId),
        eq(stripeConnections.environment, environment as "test" | "live")
      ),
    });

    if (!conn) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Stripe not connected for this environment" } }, { status: 400 });
    }

    const secretKey = decrypt(conn.encryptedStripeKey);

    const discovered = await stripeDiscovery.discoverPrices(
      secretKey
    );

    for (const price of discovered) {
      await getDb().insert(stripePrices).values({
        organizationId,
        stripePriceId: price.stripePriceId,
        stripeProductId: price.stripeProductId ?? null,
        currency: price.currency,
        unitAmount: price.unitAmount ?? null,
        billingInterval: price.billingInterval ?? null,
        meterId: price.meterId ?? null,
        environment: environment as "test" | "live",
      }).onConflictDoNothing();
    }

    return NextResponse.json({
      discovered: discovered.length,
      prices: discovered,
      environment,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Price discovery failed" } }, { status: 500 });
  }
}