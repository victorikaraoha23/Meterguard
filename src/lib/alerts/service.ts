import { createHmac, timingSafeEqual } from "crypto";

export interface AlertContext {
  ruleId: string;
  ruleName: string;
  organizationId: string;
  customerId: string;
  meterId: string;
  eventName: string;
  bucketStart: string;
  deltaQuantity: number;
  variancePercentage: number | null;
  reconciliationStatus: string;
  financialImpact: number | null;
  threshold: string;
}

export interface DeliveryResult {
  success: boolean;
  channel: "email" | "slack";
  message?: string;
  error?: string;
}

export class AlertService {
  private cooldownMap: Map<string, number> = new Map();

  isInCooldown(ruleId: string, cooldownMinutes: number): boolean {
    const lastTriggered = this.cooldownMap.get(ruleId);
    if (!lastTriggered) return false;
    return Date.now() - lastTriggered < cooldownMinutes * 60 * 1000;
  }

  markTriggered(ruleId: string): void {
    this.cooldownMap.set(ruleId, Date.now());
  }

  async deliverAlert(
    context: AlertContext,
    channel: "email" | "slack"
  ): Promise<DeliveryResult> {
    try {
      if (channel === "email") {
        return await this.deliverEmail(context);
      }
      return await this.deliverSlack(context);
    } catch (err: any) {
      return {
        success: false,
        channel,
        error: err?.message || "Delivery failed",
      };
    }
  }

  private async deliverEmail(context: AlertContext): Promise<DeliveryResult> {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return { success: false, channel: "email", error: "RESEND_API_KEY not configured" };
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "MeterGuard <noreply@meterguard.io>",
          to: [context.organizationId],
          subject: `[MeterGuard] ${context.reconciliationStatus.toUpperCase()}: ${context.ruleName}`,
          text: `Billing discrepancy detected for customer ${context.customerId}, meter ${context.meterId}. Delta: ${context.deltaQuantity}, Variance: ${context.variancePercentage ?? 0}%.`,
        }),
      });
      if (!response.ok) {
        return { success: false, channel: "email", error: `Resend API error: ${response.status}` };
      }
      return { success: true, channel: "email", message: "Email alert sent" };
    } catch (err: any) {
      return { success: false, channel: "email", error: err?.message || "Email delivery failed" };
    }
  }

  private async deliverSlack(context: AlertContext): Promise<DeliveryResult> {
    const webhookUrl = process.env.SLACK_DEFAULT_WEBHOOK_URL;
    if (!webhookUrl) {
      return { success: false, channel: "slack", error: "SLACK_DEFAULT_WEBHOOK_URL not configured" };
    }

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `*MeterGuard Alert*: ${context.reconciliationStatus.toUpperCase()}\nCustomer: ${context.customerId}\nMeter: ${context.meterId}\nDelta: ${context.deltaQuantity}\nVariance: ${context.variancePercentage ?? 0}%`,
        }),
      });
      if (!response.ok) {
        return { success: false, channel: "slack", error: `Slack webhook error: ${response.status}` };
      }
      return { success: true, channel: "slack", message: "Slack alert sent" };
    } catch (err: any) {
      return { success: false, channel: "slack", error: err?.message || "Slack delivery failed" };
    }
  }

  verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
    try {
      const [, timestamp, hash] = signature.split(",");
      if (!timestamp || !hash) return false;

      const expected = createHmac("sha256", secret)
        .update(`${timestamp}.${payload}`)
        .digest("hex");

      return timingSafeEqual(Buffer.from(hash), Buffer.from(expected));
    } catch {
      return false;
    }
  }
}

export const alertService = new AlertService();
