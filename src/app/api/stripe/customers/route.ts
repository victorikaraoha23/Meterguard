export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { stripeCustomers } from "@/lib/db/schema";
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

    const customers = await getDb().query.stripeCustomers.findMany({
      where: and(
        eq(stripeCustomers.organizationId, orgId),
        eq(stripeCustomers.environment, environment)
      ),
    });

    return NextResponse.json({ customers, environment });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list customers" } }, { status: 500 });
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

    const discovered = await stripeDiscovery.discoverCustomers(
      secretKey
    );

    // Upsert customers
    for (const customer of discovered) {
      await getDb().insert(stripeCustomers).values({
        organizationId,
        stripeCustomerId: customer.stripeCustomerId,
        environment: environment as "test" | "live",
        createdAtStripe: customer.createdAt ?? null,
      }).onConflictDoNothing();
    }

    // Also sync subscriptions
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secretKey, { apiVersion: "2026-12-12" as any });
    const { stripeSubscriptions } = await import("@/lib/db/schema");

    try {
      const subsResponse = await stripe.subscriptions.list({ limit: 100 } as any);
      for (const sub of subsResponse.data) {
        await getDb().insert(stripeSubscriptions).values({
          organizationId,
          stripeSubscriptionId: sub.id,
          stripeCustomerId: sub.customer as string,
          status: sub.status,
          environment: environment as "test" | "live",
        }).onConflictDoNothing();
      }
    } catch {
      // Subscription discovery is optional
    }

    return NextResponse.json({
      discovered: discovered.length,
      customers: discovered,
      environment,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Customer discovery failed" } }, { status: 500 });
  }
}