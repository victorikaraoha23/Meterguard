import { getDb } from "@/lib/db";
import { webhookEvents, reconciliationJobs, reconciliationRuns, auditLogs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createHmac, timingSafeEqual } from "crypto";
import { ReconciliationEngine } from "@/lib/reconciliation/engine";

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  created: number;
  account?: string;
}

export class WebhookService {
  /**
   * Verify Stripe webhook signature
   */
  verifyStripeSignature(
    payload: string,
    signature: string,
    secret: string
  ): boolean {
    try {
      const reduced = signature.split(",").reduce(
        (acc: { t?: string; v?: string[] }, part) => {
          const [key, value] = part.split("=");
          if (key === "t") acc.t = value;
          if (key === "v") acc.v = value ? [value] : [];
          return acc;
        },
        {} as { t?: string; v?: string[] }
      );
      const timestamp = reduced.t;
      const signatures = reduced.v;

      if (!timestamp || !signatures?.length) return false;

      const expected = createHmac("sha256", secret)
        .update(`${timestamp}.${payload}`)
        .digest("hex");

      return timingSafeEqual(
        Buffer.from(expected),
        Buffer.from(signatures[0])
      );
    } catch {
      return false;
    }
  }

  /**
   * Process a Stripe webhook event
   */
  async processEvent(
    event: WebhookEvent,
    provider: "stripe_platform" | "stripe_customer"
  ): Promise<{ processed: boolean; organizationId?: string; action?: string }> {
    const db = getDb();

    // Deduplication: check if already processed
    const existing = await db.query.webhookEvents.findFirst({
      where: eq(webhookEvents.eventId, event.id),
    });

    if (existing) {
      return { processed: false, action: "duplicate" };
    }

    // Record the event
    await db.insert(webhookEvents).values({
      provider,
      eventId: event.id,
      eventType: event.type,
      processed: false,
    });

    let organizationId: string | undefined;
    let action: string | undefined;

    try {
      // Resolve organization from the event
      organizationId = await this.resolveOrganization(db, event, provider);

      // Handle the event based on type
      switch (event.type) {
        case "invoice.upcoming":
          action = await this.handleInvoiceUpcoming(db, event, organizationId);
          break;
        case "invoice.created":
          action = await this.handleInvoiceCreated(db, event);
          break;
        case "customer.updated":
          action = "customer_updated";
          break;
        default:
          action = `unhandled_${event.type}`;
      }

      // Mark as processed
      await db.update(webhookEvents)
        .set({ processed: true })
        .where(eq(webhookEvents.eventId, event.id));

      // Audit log
      if (organizationId) {
        await db.insert(auditLogs).values({
          organizationId,
          action: `webhook_${event.type}`,
          entityType: "webhook_event",
          entityId: event.id,
          newValues: JSON.stringify({ type: event.type, action }),
        });
      }

      return { processed: true, organizationId, action };
    } catch (err) {
      // Don't mark as processed so it can be retried
      await db.insert(auditLogs).values({
        organizationId,
        action: `webhook_error_${event.type}`,
        entityType: "webhook_event",
        entityId: event.id,
        newValues: JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      });
      throw err;
    }
  }

  private async resolveOrganization(
    db: any,
    event: WebhookEvent,
    provider: "stripe_platform" | "stripe_customer"
  ): Promise<string | undefined> {
    // For MeterGuard platform webhooks, find org by Stripe customer ID
    if (provider === "stripe_platform") {
      const customerId = event.data.object?.customer;
      if (customerId) {
        const { billingAccounts } = await import("@/lib/db/schema");
        const account = await db.query.billingAccounts.findFirst({
          where: eq(billingAccounts.stripeCustomerId, customerId),
        });
        return account?.organizationId;
      }
      return undefined;
    }

    // For customer webhooks, find org by Stripe customer ID
    const customerId = event.data.object?.customer;
    if (customerId) {
      const customer = await db.query.stripeCustomers.findFirst({
        where: eq(/* stripeCustomers.stripeCustomerId */ customerId),
      });
      return customer?.organizationId;
    }

    return undefined;
  }

  private async handleInvoiceUpcoming(
    db: any,
    event: WebhookEvent,
    organizationId?: string
  ): Promise<string> {
    const invoice = event.data.object;
    const customerId = invoice.customer;
    void customerId;
    const amountDue = invoice.amount_due || 0;
    void amountDue;
    const dueDate = invoice.due_date
      ? new Date(invoice.due_date * 1000)
      : null;
    void dueDate;

    // Trigger reconciliation for this customer
    if (organizationId) {
      try {
        const [job] = await db.insert(reconciliationJobs).values({
          organizationId,
          status: "running",
          scheduledAt: new Date(),
          startedAt: new Date(),
          environment: "live",
        }).returning();

        const [run] = await db.insert(reconciliationRuns).values({
          organizationId,
          jobId: job.id,
          status: "running",
          startedAt: new Date(),
        }).returning();

        const engine = new ReconciliationEngine({
          gracePeriodMinutes: 0, // No grace for invoice-triggered
          environment: "live",
        });

        await engine.run(organizationId, run.id, job.id);
      } catch (err) {
        // Reconciliation failure shouldn't fail webhook processing
        console.error("Reconciliation triggered by webhook failed:", err instanceof Error ? err.message : String(err));
      }
    }

    return `invoice_upcoming_${invoice.id}_amount_${amountDue}`;
  }

  private async handleInvoiceCreated(
    db: any,
    event: WebhookEvent,
  ): Promise<string> {
    const invoice = event.data.object;
    const customerId = invoice.customer;
    const amountDue = invoice.amount_due || 0;
    void customerId;
    void amountDue;
    const dueDate = invoice.due_date
      ? new Date(invoice.due_date * 1000)
      : null;
    void dueDate;
    return `invoice_created_${invoice.id}`;
  }
}

export const webhookService = new WebhookService();