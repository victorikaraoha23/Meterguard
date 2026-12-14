import Stripe from "stripe";

export interface DiscoveredCustomer {
  stripeCustomerId: string;
  createdAt?: Date;
}

export interface DiscoveredPrice {
  stripePriceId: string;
  stripeProductId?: string;
  currency: string;
  unitAmount?: string;
  billingInterval?: string;
  meterId?: string;
}

export interface DiscoveredSubscription {
  stripeSubscriptionId: string;
  stripeCustomerId: string;
  status: string;
}

export class StripeDiscovery {
  private currentKey: string | null = null;
  private stripe: any | null = null;
  private apiVersion = "2026-12-12";

  private getStripe(secretKey: string): any {
    if (!this.stripe || this.currentKey !== secretKey) {
      this.stripe = new Stripe(secretKey, { apiVersion: this.apiVersion as any });
      this.currentKey = secretKey;
    }
    return this.stripe;
  }

  async discoverCustomers(
    secretKey: string
  ): Promise<DiscoveredCustomer[]> {
    const stripe = this.getStripe(secretKey);
    const customers: DiscoveredCustomer[] = [];

    try {
      const response = await stripe.customers.list({
        limit: 100,
      } as any);

      for (const customer of response.data) {
        customers.push({
          stripeCustomerId: customer.id,
          createdAt: customer.created ? new Date(customer.created * 1000) : undefined,
        });
      }

      return customers;
    } catch (err) {
      if (err instanceof Error && "statusCode" in err && (err.statusCode === 401 || err.statusCode === 403)) {
        throw new Error(
          `Stripe authentication or permission error: ${err instanceof Error ? err.message : String(err)}`
        );
      }
      throw err;
    }
  }

  async discoverPrices(
    secretKey: string
  ): Promise<DiscoveredPrice[]> {
    const stripe = this.getStripe(secretKey);
    const prices: DiscoveredPrice[] = [];

    try {
      const response = await stripe.prices.list({
        limit: 100,
        active: true,
      } as any);

      for (const price of response.data) {
        const productId = price.product as string | undefined;
        const unitAmount = price.unit_amount?.toString() || undefined;
        const currency = price.currency || "usd";

        // Determine billing interval from recurring info
        let billingInterval: string | undefined;
        if (price.recurring) {
          billingInterval = price.recurring.interval || undefined;
        }

        // Try to find associated meter
        let meterId: string | undefined;
        if (price.metadata && price.metadata.meter_id) {
          meterId = price.metadata.meter_id;
        }

        prices.push({
          stripePriceId: price.id,
          stripeProductId: productId,
          currency,
          unitAmount,
          billingInterval,
          meterId,
        });
      }

      return prices;
    } catch (err) {
      if (err instanceof Error && "statusCode" in err && (err.statusCode === 401 || err.statusCode === 403)) {
        throw new Error(
          `Stripe authentication or permission error: ${err instanceof Error ? err.message : String(err)}`
        );
      }
      throw err;
    }
  }

  async discoverSubscriptions(
    secretKey: string
  ): Promise<DiscoveredSubscription[]> {
    const stripe = this.getStripe(secretKey);
    const subscriptions: DiscoveredSubscription[] = [];

    try {
      const response = await stripe.subscriptions.list({
        limit: 100,
      } as any);

      for (const sub of response.data) {
        subscriptions.push({
          stripeSubscriptionId: sub.id,
          stripeCustomerId: sub.customer as string,
          status: sub.status,
        });
      }

      return subscriptions;
    } catch (err) {
      if (err instanceof Error && "statusCode" in err && (err.statusCode === 401 || err.statusCode === 403)) {
        throw new Error(
          `Stripe authentication or permission error: ${err instanceof Error ? err.message : String(err)}`
        );
      }
      throw err;
    }
  }
}

export const stripeDiscovery = new StripeDiscovery();