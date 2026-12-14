import Stripe from "stripe";

let stripeClient: any = null;

function getStripe(): any {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-12-18.acacia",
    });
  }
  return stripeClient;
}

export async function submitMeterUsage({
  meterEventName,
  stripeCustomerId,
  value,
  timestamp,
}: {
  meterEventName: string;
  stripeCustomerId: string;
  value: number;
  timestamp: number;
}) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.billing.meterEvents.create({
    event_name: meterEventName,
    payload: {
      stripe_customer_id: stripeCustomerId,
      value,
      timestamp,
    },
  });
}

export async function retrieveMeterUsageSummary({
  meter,
  customer,
  start,
  end,
}: {
  meter: string;
  customer: string;
  start: number;
  end: number;
}) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.billing.meters.retrieveUsageSummary(meter, customer, {
    start_date: start,
    end_date: end,
  });
}
