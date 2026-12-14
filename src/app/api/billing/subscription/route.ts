export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { getDb } from "@/lib/db";
import { billingSubscriptions, usageEntitlements } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(organizationId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const db = getDb();
    const [subscription] = await db.query.billingSubscriptions.findMany({
      where: eq(billingSubscriptions.organizationId, organizationId),
    });

    const entitlements = await db.query.usageEntitlements.findFirst({
      where: eq(usageEntitlements.organizationId, organizationId),
    });

    return NextResponse.json({
      subscription: subscription || null,
      entitlements: entitlements || null,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) } }, { status: 500 });
  }
}