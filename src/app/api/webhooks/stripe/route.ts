export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { webhookService } from "@/lib/webhooks/service";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("stripe-signature");
    const secret = process.env.STRIPE_PLATFORM_WEBHOOK_SECRET;

    if (!signature || !secret) {
      return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    const payload = await req.text();

    if (!webhookService.verifyStripeSignature(payload, signature, secret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(payload);

    const result = await webhookService.processEvent(
      {
        id: event.id,
        type: event.type,
        data: event.data,
        created: event.created,
        account: event.account,
      },
      "stripe_platform"
    );

    return NextResponse.json({
      received: true,
      processed: result.processed,
      organizationId: result.organizationId,
      action: result.action,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) } }, { status: 500 });
  }
}