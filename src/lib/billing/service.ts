import { getDb } from "@/lib/db";
import { billingAccounts, billingSubscriptions, usageEntitlements } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import Stripe from "stripe";
export interface PlanConfig {
  id: string;
  name: string;
  description: string;
  price: number; // monthly price in dollars
  stripePriceId: string | null; // set when Stripe platform is configured
  metersLimit: number | null;
  reconciliationFrequency: "daily" | "hourly";
  maxMonthlyVolume: number | null; // dollars of metered billing
  emailAlerts: boolean;
  slackAlerts: boolean;
  preInvoiceMonitoring: boolean;
  advancedRules: boolean;
}

export const PLANS: Record<string, PlanConfig> = {
  free: {
    id: "free",
    name: "Free Audit",
    description: "One meter, up to 30 days of historical comparison, basic discrepancy report",
    price: 0,
    stripePriceId: null,
    metersLimit: 1,
    reconciliationFrequency: "daily",
    maxMonthlyVolume: 50000,
    emailAlerts: false,
    slackAlerts: false,
    preInvoiceMonitoring: false,
    advancedRules: false,
  },
  starter: {
    id: "starter",
    name: "Starter",
    description: "Up to 3 meters, daily reconciliation, email and Slack alerts",
    price: 299,
    stripePriceId: null,
    metersLimit: 3,
    reconciliationFrequency: "daily",
    maxMonthlyVolume: 50000,
    emailAlerts: true,
    slackAlerts: true,
    preInvoiceMonitoring: false,
    advancedRules: false,
  },
  growth: {
    id: "growth",
    name: "Growth",
    description: "Unlimited meters, hourly reconciliation, pre-invoice monitoring, advanced alerts",
    price: 699,
    stripePriceId: null,
    metersLimit: null as number | null, // unlimited
    reconciliationFrequency: "hourly",
    maxMonthlyVolume: 250000,
    emailAlerts: true,
    slackAlerts: true,
    preInvoiceMonitoring: true,
    advancedRules: true,
  },
  scale: {
    id: "scale",
    name: "Scale",
    description: "Multi-workspace, advanced reconciliation rules, higher execution limits, custom monitoring",
    price: 1499,
    stripePriceId: null,
    metersLimit: null as number | null,
    reconciliationFrequency: "hourly",
    maxMonthlyVolume: null,
    emailAlerts: true,
    slackAlerts: true,
    preInvoiceMonitoring: true,
    advancedRules: true,
  },
};

export class BillingService {
  private stripe: any | null = null;
  private apiVersion = "2026-12-12";

  private getStripe(): any | null {
    const secretKey = process.env.STRIPE_PLATFORM_SECRET_KEY;
    if (!secretKey) return null;
    if (!this.stripe) {
      this.stripe = new Stripe(secretKey, { apiVersion: this.apiVersion as any });
    }
    return this.stripe;
  }

  async getPlan(planId: string): Promise<PlanConfig | null> {
    return PLANS[planId] || null;
  }

  async getAllPlans(): Promise<PlanConfig[]> {
    return Object.values(PLANS);
  }

  async getEntitlements(organizationId: string): Promise<any> {
    const db = getDb();
    return db.query.usageEntitlements.findFirst({
      where: eq(usageEntitlements.organizationId, organizationId),
    });
  }

  async ensureEntitlements(organizationId: string, planId: string = "free"): Promise<any> {
    const db = getDb();
    const existing = await db.query.usageEntitlements.findFirst({
      where: eq(usageEntitlements.organizationId, organizationId),
    });

    if (existing) return existing;

    const plan = PLANS[planId];
    if (!plan) throw new Error(`Unknown plan: ${planId}`);

    return db.insert(usageEntitlements).values({
      organizationId,
      plan: plan.id,
      metersLimit: plan.metersLimit ?? 1,
      reconciliationFrequency: plan.reconciliationFrequency,
      maxMonthlyVolume: plan.maxMonthlyVolume?.toString() ?? null,
      emailAlerts: plan.emailAlerts,
      slackAlerts: plan.slackAlerts,
      preInvoiceMonitoring: plan.preInvoiceMonitoring,
      advancedRules: plan.advancedRules,
    }).returning();
  }

  async createCheckoutSession(
    organizationId: string,
    planId: string,
    successUrl: string,
    cancelUrl: string
  ): Promise<{ sessionId: string; url: string }> {
    const stripe = this.getStripe();
    if (!stripe) {
      throw new Error("Stripe platform not configured. Set STRIPE_PLATFORM_SECRET_KEY.");
    }

    const db = getDb();

    // Get or create billing account
    let account = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.organizationId, organizationId),
    });

    if (!account) {
      // Create Stripe customer
      const customer = await stripe.customers.create({
        metadata: { organizationId },
      });

      [account] = await db.insert(billingAccounts).values({
        organizationId,
        stripeCustomerId: customer.id,
        status: "active",
      }).returning();
    }

    const plan = PLANS[planId];
    if (!plan) throw new Error(`Unknown plan: ${planId}`);
    if (!plan.stripePriceId) {
      throw new Error(`Plan ${planId} has no Stripe price configured`);
    }

    const session = await stripe.checkout.sessions.create({
      customer: account.stripeCustomerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: {
        metadata: { organizationId, planId },
      },
    });

    return { sessionId: session.id, url: session.url };
  }

  async createBillingPortalSession(
    organizationId: string,
    returnUrl: string
  ): Promise<{ url: string }> {
    const stripe = this.getStripe();
    if (!stripe) {
      throw new Error("Stripe platform not configured");
    }

    const db = getDb();
    const account = await db.query.billingAccounts.findFirst({
      where: eq(billingAccounts.organizationId, organizationId),
    });

    if (!account) {
      throw new Error("No billing account found");
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: account.stripeCustomerId,
      return_url: returnUrl,
    });

    return { url: session.url };
  }

  async syncSubscriptionStatus(
    stripeSubscriptionId: string
  ): Promise<{ organizationId: string; status: string; planId: string } | null> {
    const stripe = this.getStripe();
    if (!stripe) return null;

    const db = getDb();

    const sub = await db.query.billingSubscriptions.findFirst({
      where: eq(billingSubscriptions.stripeSubscriptionId, stripeSubscriptionId),
    });

    if (!sub) return null;

    try {
      const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);

      await db.update(billingSubscriptions).set({
        status: stripeSub.status,
        currentPeriodStart: stripeSub.current_period_start
          ? new Date(stripeSub.current_period_start * 1000)
          : null,
        currentPeriodEnd: stripeSub.current_period_end
          ? new Date(stripeSub.current_period_end * 1000)
          : null,
        cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
        updatedAt: new Date(),
      }).where(eq(billingSubscriptions.id, sub.id));

      // Update entitlements based on plan
      const priceId = stripeSub.items.data[0]?.price.id;
      const planEntry = Object.entries(PLANS).find(
        ([, p]) => p.stripePriceId === priceId
      );

      if (planEntry) {
        const [planId, plan] = planEntry;
        await db.update(usageEntitlements).set({
          plan: planId,
          metersLimit: plan.metersLimit ?? 1,
          reconciliationFrequency: plan.reconciliationFrequency,
          maxMonthlyVolume: plan.maxMonthlyVolume?.toString() ?? null,
          emailAlerts: plan.emailAlerts,
          slackAlerts: plan.slackAlerts,
          preInvoiceMonitoring: plan.preInvoiceMonitoring,
          advancedRules: plan.advancedRules,
          updatedAt: new Date(),
        }).where(eq(usageEntitlements.organizationId, sub.organizationId));
      }

      return {
        organizationId: sub.organizationId,
        status: stripeSub.status,
        planId: sub.stripePriceId,
      };
    } catch (err) {
      console.error("Subscription sync failed:", err instanceof Error ? err.message : String(err));
      return null;
    }
  }

  async checkEntitlement(
    organizationId: string,
    feature: "meters" | "reconciliation" | "email_alerts" | "slack_alerts" | "pre_invoice_monitoring" | "advanced_rules"
  ): Promise<{ allowed: boolean; limit?: number; current?: number }> {
    const db = getDb();
    const entitlements = await db.query.usageEntitlements.findFirst({
      where: eq(usageEntitlements.organizationId, organizationId),
    });

    if (!entitlements) {
      return { allowed: false };
    }

    switch (feature) {
      case "email_alerts":
        return { allowed: entitlements.emailAlerts };
      case "slack_alerts":
        return { allowed: entitlements.slackAlerts };
      case "pre_invoice_monitoring":
        return { allowed: entitlements.preInvoiceMonitoring };
      case "advanced_rules":
        return { allowed: entitlements.advancedRules };
      case "meters":
        return {
          allowed: entitlements.metersLimit === null || true, // Check against current usage separately
          limit: entitlements.metersLimit,
        };
      case "reconciliation":
        return {
          allowed: true,
          current: 0, // Would count current jobs
        };
    }

    return { allowed: false };
  }
}

export const billingService = new BillingService();