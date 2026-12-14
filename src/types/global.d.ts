declare module "stripe" {
  namespace Stripe {
    interface StripeConstructor {
      new (key: string, config?: Stripe.StripeOptions): Stripe;
    }
    interface StripeOptions {
      apiVersion?: string;
    }
    interface Stripe {
      billing: {
        meters: {
          list: (opts?: any) => Promise<{ data: any[] }>;
          retrieveUsageSummary: (meter: string, customer: string, opts?: any) => Promise<{ total_usage: number | null }>;
        };
        customers: {
          list: (opts?: any) => Promise<{ data: any[] }>;
          create: (opts?: any) => Promise<any>;
        };
        checkout: {
          sessions: {
            create: (opts?: any) => Promise<any>;
          };
        };
        billingPortal: {
          sessions: {
            create: (opts?: any) => Promise<any>;
          };
        };
        subscriptions: {
          retrieve: (id: string) => Promise<any>;
        };
        subscriptionItems: {
          createUsageRecord: (id: string, opts?: any) => Promise<any>;
        };
      };
    }
  }
  const Stripe: Stripe.StripeConstructor;
  export default Stripe;
}
