export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { stripeConnections } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { decrypt } from "@/lib/encryption";
import Stripe from "stripe";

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
    if (!member)    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a member of this organization" } }, { status: 403 });

    const connection = await getDb().query.stripeConnections.findFirst({
      where: and(eq(stripeConnections.organizationId, orgId), eq(stripeConnections.environment, environment)),
    });

    if (!connection) {
      return NextResponse.json({ connected: false, environment });
    }

    let decryptedKey: string | null = null;
    let stripeAccountId: string | null = null;
    try {
      decryptedKey = decrypt(connection.encryptedStripeKey);
      stripeAccountId = connection.stripeAccountId ?? null;
    } catch {
      // Decryption failed - key may be corrupted
    }

    // Verify with Stripe
    let connectionStatus = "unknown";
    if (decryptedKey) {
      const stripe = new Stripe(decryptedKey, { apiVersion: "2026-12-12" as any });
      try {
        const account = await (stripe as any).accounts.retrieve();
        stripeAccountId = account.id;
        connectionStatus = "connected";
      } catch {
        connectionStatus = "error";
      }
    }

    return NextResponse.json({
      connected: !!decryptedKey,
      environment,
      stripeAccountId,
      lastConnectedAt: connection.lastConnectedAt,
      lastSyncAt: connection.lastSyncAt,
      connectionStatus,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to get Stripe connection" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, encryptedKey, environment } = body;

    if (!organizationId || !encryptedKey || !environment) {
      return NextResponse.json({ error: "organizationId, encryptedKey, and environment are required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    // Validate the key by connecting to Stripe
    const stripe = new Stripe(encryptedKey, { apiVersion: "2026-12-12" as any });
    let stripeAccountId: string | null = null;
    try {
      const account = await (stripe as any).accounts.retrieve();
      stripeAccountId = account.id;
    } catch {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid Stripe API key" } }, { status: 400 });
    }

    const { createOrUpdateStripeConnection } = await import("@/lib/db/queries");
    await createOrUpdateStripeConnection(organizationId, {
      encryptedStripeKey: encryptedKey,
      environment: environment as "test" | "live",
      stripeAccountId: stripeAccountId ?? undefined,
    });

    return NextResponse.json({ ok: true, stripeAccountId, environment });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to connect Stripe" } }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");
    const environment = (searchParams.get("environment") || "test") as "test" | "live";

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(orgId!, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    const { deleteStripeConnection } = await import("@/lib/db/queries");
    await deleteStripeConnection(orgId!, environment);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to disconnect Stripe" } }, { status: 500 });
  }
}