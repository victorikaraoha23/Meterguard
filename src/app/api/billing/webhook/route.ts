export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { billingService } from "@/lib/billing/service";
import { createHmac } from "crypto";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("stripe-signature");
    const secret = process.env.STRIPE_PLATFORM_WEBHOOK_SECRET;

    if (!signature || !secret) {
      return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    const payload = await req.text();

    // Verify signature
    const headerParts = signature.split(",");
    let timestamp: string | undefined;
    const signatures: string[] = [];

    for (const part of headerParts) {
      const [key, value] = part.split("=");
      if (key === "t") timestamp = value;
      if (key === "v") signatures.push(value);
    }

    if (!timestamp || signatures.length === 0) {
      return NextResponse.json({ error: "Invalid signature header" }, { status: 400 });
    }

    const expected = createHmac("sha256", secret)
      .update(`${timestamp}.${payload}`)
      .digest("hex");

    const valid = signatures.some((sig) => {
      const buf1 = Buffer.from(expected);
      const buf2 = Buffer.from(sig);
      if (buf1.length !== buf2.length) return false;
      let result = 0;
      for (let i = 0; i < buf1.length; i++) {
        result |= buf1[i] ^ buf2[i];
      }
      return result === 0;
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(payload);

    // Handle platform billing events
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const organizationId = session.metadata?.organizationId;
        const planId = session.metadata?.planId;

        if (organizationId && planId) {
          await billingService.ensureEntitlements(organizationId, planId);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        await billingService.syncSubscriptionStatus(subscription.id);
        break;
      }

      case "invoice.payment_failed": {
        // Handle payment failure - could downgrade plan
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) } }, { status: 500 });
  }
}