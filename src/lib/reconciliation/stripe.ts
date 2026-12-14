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

export interface StripeMeterSummary {
  stripeMeterId: string;
  displayName: string;
  eventName: string;
  aggregationFormula: string;
  status: string;
  isSupported: boolean;
  lastSyncedAt: Date | null;
}

export async function getMeterEventSummaries(organizationId: string, environment: "test" | "live"): Promise<StripeMeterSummary[]> {
  const stripe = getStripe();
  if (!stripe) return [];

  try {
    const meters = await stripe.billing.meters.list({ limit: 100 });
    const supported: string[] = ["sum", "count", "last"];
    return meters.data.map((m: any) => {
      const formula = (m as any).aggregation_formula || "sum";
      return {
        stripeMeterId: m.id,
        displayName: m.name || m.id,
        eventName: m.event_name || "",
        aggregationFormula: formula,
        status: m.livemode === (environment === "live") ? "active" : "inactive",
        isSupported: supported.includes(formula),
        lastSyncedAt: new Date(),
      };
    });
  } catch {
    return [];
  }
}

export async function getMeterUsage(
  stripeMeterId: string,
  customerId: string,
  start: Date,
  end: Date
): Promise<number | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  try {
    const summary = await stripe.billing.meters.retrieveUsageSummary(
      stripeMeterId,
      customerId,
      {
        start_date: Math.floor(start.getTime() / 1000),
        end_date: Math.floor(end.getTime() / 1000),
      }
    );
    return summary.total_usage ?? 0;
  } catch {
    return null;
  }
}
