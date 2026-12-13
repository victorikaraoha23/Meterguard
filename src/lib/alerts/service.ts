import { getDb } from "@/lib/db";
import { alertRules, alertDeliveries, notificationIntegrations, reconciliationResults } from "@/lib/db/schema";
import { eq, and, gte, sql } from "drizzle-orm";

export interface AlertCheckContext {
  organizationId: string;
  result: {
    stripeCustomerId: string;
    stripeMeterId: string;
    meterEventName: string;
    bucketStart: Date;
    bucketEnd: Date;
    internalQuantity: string;
    stripeQuantity: string;
    deltaQuantity: string;
    absoluteDelta: string;
    variancePercentage: number | null;
    estimatedFinancialImpact: string | null;
    currency: string;
    reconciliationStatus: string;
  };
}

export interface AlertRule {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  threshold: string;
  channel: "email" | "slack";
  enabled: boolean;
  cooldownMinutes: number;
  lastTriggeredAt: Date | null;
}

export interface NotificationIntegration {
  id: string;
  organizationId: string;
  type: "slack";
  webhookUrl: string | null;
  enabled: boolean;
}

export class AlertService {
  async checkThresholds(context: AlertCheckContext): Promise<void> {
    const db = getDb();
    const { organizationId } = context;

    // Get active alert rules for this org
    const rules = await db.query.alertRules.findMany({
      where: and(
        eq(alertRules.organizationId, organizationId),
        eq(alertRules.enabled, true)
      ),
    });

    if (rules.length === 0) return;

    const { result } = context;

    for (const rule of rules) {
      // Check cooldown
      if (rule.lastTriggeredAt) {
        const cooldownMs = rule.cooldownMinutes * 60 * 1000;
        const sinceLastTrigger = Date.now() - rule.lastTriggeredAt.getTime();
        if (sinceLastTrigger < cooldownMs) {
          continue; // Still in cooldown
        }
      }

      let shouldAlert = false;

      switch (rule.type) {
        case "percentage_variance":
          if (
            result.variancePercentage !== null &&
            result.variancePercentage >= Number(rule.threshold)
          ) {
            shouldAlert = true;
          }
          break;
        case "absolute_variance":
          if (
            result.absoluteDelta &&
            Number(result.absoluteDelta) >= Number(rule.threshold)
          ) {
            shouldAlert = true;
          }
          break;
        case "financial_exposure":
          if (
            result.estimatedFinancialImpact &&
            Number(result.estimatedFinancialImpact) >= Number(rule.threshold)
          ) {
            shouldAlert = true;
          }
          break;
        case "missing_usage":
          if (
            result.reconciliationStatus === "missing_internal_data" ||
            result.reconciliationStatus === "missing_stripe_data"
          ) {
            shouldAlert = true;
          }
          break;
        case "unknown_meter":
          if (result.reconciliationStatus === "unsupported_configuration") {
            shouldAlert = true;
          }
          break;
        case "reconciliation_failure":
          if (result.reconciliationStatus === "api_error") {
            shouldAlert = true;
          }
          break;
        case "stripe_connection_failure":
          // Handled at connection level, not here
          break;
      }

      if (!shouldAlert) continue;

      // Get notification integrations
      const integrations = await db.query.notificationIntegrations.findMany({
        where: and(
          eq(notificationIntegrations.organizationId, organizationId),
          eq(notificationIntegrations.enabled, true)
        ),
      });

      const matchingIntegration = integrations.find(
        (i) => i.type === rule.channel
      ) as NotificationIntegration | undefined;

      if (!matchingIntegration) continue;

      // Deliver alert
      const delivered = await this.deliverAlert(
        rule,
        matchingIntegration,
        context
      );

      // Record delivery
      await db.insert(alertDeliveries).values({
        organizationId,
        alertRuleId: rule.id,
        channel: rule.channel as "email" | "slack",
        status: delivered ? "delivered" : "failed",
        deliveredAt: delivered ? new Date() : null,
        errorMessage: delivered ? null : "Delivery failed",
      });

      // Update last triggered
      await db.update(alertRules)
        .set({ lastTriggeredAt: new Date() })
        .where(eq(alertRules.id, rule.id));
    }
  }

  private async deliverAlert(
    rule: AlertRule,
    integration: NotificationIntegration,
    context: AlertCheckContext
  ): Promise<boolean> {
    const { result } = context;

    const message = this.formatMessage(rule, result);

    if (rule.channel === "email") {
      // Email via Resend - implemented in email adapter
      return this.sendEmailAlert(integration, rule, message);
    } else if (rule.channel === "slack") {
      return this.sendSlackAlert(integration, rule, message);
    }

    return false;
  }

  private formatMessage(rule: AlertRule, result: any): string {
    const variance = result.variancePercentage !== null
      ? ` (${result.variancePercentage.toFixed(2)}%)`
      : "";
    const impact = result.estimatedFinancialImpact
      ? ` Estimated financial impact: $${result.estimatedFinancialImpact}.`
      : "";

    return `MeterGuard Alert: ${rule.name}\n` +
      `Customer: ${result.stripeCustomerId}\n` +
      `Meter: ${result.stripeMeterId}\n` +
      `Event: ${result.meterEventName}\n` +
      `Bucket: ${result.bucketStart.toISOString()} - ${result.bucketEnd.toISOString()}\n` +
      `Status: ${result.reconciliationStatus.replace(/_/g, " ").toUpperCase()}\n` +
      `Variance: ${result.deltaQuantity}${variance}${impact}`;
  }

  private async sendEmailAlert(
    integration: NotificationIntegration,
    rule: AlertRule,
    message: string
  ): Promise<boolean> {
    try {
      const resendApiKey = process.env.RESEND_API_KEY;
      const fromEmail = process.env.RESEND_FROM_EMAIL;

      if (!resendApiKey || !fromEmail) {
        console.error("Resend not configured");
        return false;
      }

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: ["billing@organization.com"], // Would come from user settings
          subject: `MeterGuard Alert: ${rule.name}`,
          text: message,
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  private async sendSlackAlert(
    integration: NotificationIntegration,
    rule: AlertRule,
    message: string
  ): Promise<boolean> {
    try {
      if (!integration.webhookUrl) return false;

      const response = await fetch(integration.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: message,
          username: "MeterGuard",
          icon_emoji: ":warning:",
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}

export const alertService = new AlertService();

export async function createAlertIfThresholdExceeded(
  organizationId: string,
  result: any
): Promise<void> {
  await alertService.checkThresholds({
    organizationId,
    result: {
      stripeCustomerId: result.stripeCustomerId,
      stripeMeterId: result.stripeMeterId,
      meterEventName: result.meterEventName,
      bucketStart: result.bucketStart,
      bucketEnd: result.bucketEnd,
      internalQuantity: result.internalQuantity,
      stripeQuantity: result.stripeQuantity,
      deltaQuantity: result.deltaQuantity,
      absoluteDelta: result.absoluteDelta,
      variancePercentage: result.variancePercentage,
      estimatedFinancialImpact: result.estimatedFinancialImpact,
      currency: result.currency,
      reconciliationStatus: result.reconciliationStatus,
    },
  });
}