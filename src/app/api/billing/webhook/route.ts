import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

export async function POST(_req: Request) {
  const signature = _req.headers.get("stripe-signature");
  const body = await _req.text();

  if (!signature || !process.env.STRIPE_PLATFORM_WEBHOOK_SECRET) {
    return NextResponse.json({ error: { code: "webhook_unauthorized", message: "Webhook secret not configured" } }, { status: 401 });
  }

  try {
    const [, timestamp, hash] = signature.split(",");
    const expected = createHmac("sha256", process.env.STRIPE_PLATFORM_WEBHOOK_SECRET!)
      .update(`${timestamp}.${body}`)
      .digest("hex");
    if (!timingSafeEqual(Buffer.from(hash), Buffer.from(expected))) {
      return NextResponse.json({ error: { code: "webhook_invalid", message: "Invalid signature" } }, { status: 401 });
    }

    const event = JSON.parse(body);
    return NextResponse.json({ received: true, eventType: event.type });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "webhook_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
