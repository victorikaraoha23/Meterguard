export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { billingService } from "@/lib/billing/service";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";

export async function POST(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const body = await req.json();
    const { organizationId, planId, successUrl, cancelUrl } = body;

    if (!organizationId || !planId || !successUrl || !cancelUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const member = await getMember(organizationId, session.userId);
    if (!member || member.role !== "owner") {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const { sessionId, url } = await billingService.createCheckoutSession(
      organizationId,
      planId,
      successUrl,
      cancelUrl
    );

    return NextResponse.json({ sessionId, url });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) } }, { status: 500 });
  }
}