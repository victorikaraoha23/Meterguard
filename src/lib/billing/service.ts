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

export async function getOrCreateStripeCustomer(email: string, metadata?: Record<string, string>) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  const customers = await stripe.customers.list({ email, limit: 1 });
  if (customers.data.length > 0) {
    return customers.data[0];
  }
  return await stripe.customers.create({ email, metadata });
}

export async function createCheckoutSession({
  customerId,
  priceId,
  successUrl,
  cancelUrl,
  mode = "subscription",
}: {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  mode?: "subscription" | "payment";
}) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    mode,
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
}

export async function createCustomerPortalSession(customerId: string, returnUrl: string) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
}

export async function getSubscription(subscriptionId: string) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.subscriptions.retrieve(subscriptionId);
}

export async function submitUsage(subscriptionItemId: string, quantity: number, timestamp: number) {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe not configured");

  return await stripe.subscriptionItems.createUsageRecord(subscriptionItemId, {
    quantity,
    timestamp,
    action: "set",
  });
}
