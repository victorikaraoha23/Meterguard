import Stripe from "stripe";

export interface MeterSummary {
  quantity: string;
  retrievedAt: Date;
}

export class StripeUsageRetrieval {
  private currentKey: string | null = null;
  private stripe: Stripe | null = null;
  private apiVersion = "2026-12-12";

  private getStripe(secretKey: string): Stripe {
    if (!this.stripe || this.currentKey !== secretKey) {
      this.stripe = new Stripe(secretKey, { apiVersion: this.apiVersion as any });
      this.currentKey = secretKey;
    }
    return this.stripe;
  }

  async getMeterSummaries(
    secretKey: string,
    stripeMeterId: string,
    environment: "test" | "live"
  ): Promise<Map<string, MeterSummary>> {
    const stripe = this.getStripe(secretKey);
    const summaries = new Map<string, MeterSummary>();

    try {
      // Stripe Billing Meter Event Summaries API
      // Summaries are customer-specific; we need to paginate
      const response = await stripe.billing.meterEventSummaries.list(
        stripeMeterId,
        {
          limit: 100,
          expand: ["data.customer"],
        } as any
      );

      for (const summary of response.data) {
        // The summary contains aggregated usage per customer
        const customerId = summary.customer as string;
        const totalQuantity = summary.total_quantity?.toString() || "0";
        const bucketKey = `${customerId}|${summary.start}`.replace("T", " ");

        summaries.set(bucketKey, {
          quantity: totalQuantity,
          retrievedAt: new Date(),
        });
      }
    } catch (err: any) {
      // Check for authentication/permission errors
      if (err.statusCode === 401 || err.statusCode === 403) {
        throw new Error(
          `Stripe authentication or permission error: ${err.message}. Ensure the restricted API key has read access to billing meters.`
        );
      }
      if (err.statusCode === 429) {
        throw new Error(
          `Stripe rate limit exceeded. Retry with backoff: ${err.message}`
        );
      }
      throw err;
    }

    return summaries;
  }

  async getMeterSummaryByCustomer(
    secretKey: string,
    stripeMeterId: string,
    stripeCustomerId: string,
    startTime: Date,
    endTime: Date,
    environment: "test" | "live"
  ): Promise<{ quantity: string; retrievedAt: Date } | null> {
    const stripe = this.getStripe(secretKey);

    try {
      const response = await stripe.billing.meterEventSummaries.retrieve(
        stripeMeterId,
        stripeCustomerId,
        {
          start: Math.floor(startTime.getTime() / 1000),
          end: Math.floor(endTime.getTime() / 1000),
        } as any
      );

      if (!response) return null;

      return {
        quantity: response.total_quantity?.toString() || "0",
        retrievedAt: new Date(),
      };
    } catch (err: any) {
      if (err.statusCode === 404) {
        return null; // No data for this customer/meter
      }
      throw err;
    }
  }

  async validateConnection(secretKey: string): Promise<{
    valid: boolean;
    accountId?: string;
    error?: string;
  }> {
    const stripe = this.getStripe(secretKey);
    try {
      const account = await (stripe as any).accounts.retrieve();
      return { valid: true, accountId: account.id };
    } catch (err: any) {
      return {
        valid: false,
        error: err.message || "Unknown Stripe connection error",
      };
    }
  }
}

export const stripeUsageRetrieval = new StripeUsageRetrieval();