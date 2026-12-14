import {
  stripeMeters,
  usageSnapshots,
  stripeCustomers,
  stripePrices,
  stripeSubscriptions,
  reconciliationResults,
  reconciliationRuns,
  reconciliationJobs,
  reconciliationRevisions,
  stripeConnections,
} from "@/lib/db/schema";
import { eq, and, desc, asc, gte, lt, sql, count } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/encryption";
import { stripeUsageRetrieval } from "@/lib/reconciliation/stripe";
import { createAlertIfThresholdExceeded } from "@/lib/alerts/service";

// Types
export interface ReconciliationConfig {
  gracePeriodMinutes: number;
  environment: "test" | "live";
}

export interface BucketComparison {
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
  varianceExceptional: boolean;
  estimatedFinancialImpact: string | null;
  currency: string;
  reconciliationStatus: string;
  confidence: number;
  stripeRetrievedAt: Date | null;
  reconciliationReason: string;
}

export interface ReconciliationRunResult {
  runId: string;
  jobId: string;
  organizationId: string;
  environment: string;
  bucketsCompared: number;
  bucketsMatched: number;
  bucketsDiscrepant: number;
  bucketsProvisional: number;
  bucketsPending: number;
  results: BucketComparison[];
  errors: string[];
}

// Decimal-safe arithmetic using string-based operations
function decimalSubtract(a: string, b: string): string {
  // Use BigInt-like decimal arithmetic by scaling to 10 decimal places
  const scale = 10;
  const scaleFactor = BigInt(10 ** scale);
  const aScaled = toScaledBigInt(a, scale);
  const bScaled = toScaledBigInt(b, scale);
  const result = aScaled - bScaled;
  return fromScaledBigInt(result, scale);
}

function decimalAbs(a: string): string {
  return a.startsWith("-") ? a.slice(1) : a;
}

function decimalLt(a: string, b: string): boolean {
  const scale = 10;
  const scaleFactor = BigInt(10 ** scale);
  return toScaledBigInt(a, scale) < toScaledBigInt(b, scale);
}

function decimalGt(a: string, b: string): boolean {
  const scale = 10;
  const scaleFactor = BigInt(10 ** scale);
  return toScaledBigInt(a, scale) > toScaledBigInt(b, scale);
}

function decimalEq(a: string, b: string): boolean {
  return a === b;
}

function toScaledBigInt(value: string, scale: number): bigint {
  const parts = value.split(".");
  const intPart = parts[0] || "0";
  const fracPart = (parts[1] || "").padEnd(scale, "0").slice(0, scale);
  const sign = intPart.startsWith("-") ? -1 : 1;
  const cleanInt = intPart.replace(/^-/, "");
  const combined = (cleanInt + fracPart).replace(/^0+/, "") || "0";
  return BigInt(combined) * BigInt(sign);
}

function fromScaledBigInt(value: bigint, scale: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = value < 0 ? -value : value;
  const str = abs.toString().padStart(scale + 1, "0");
  const intPart = str.slice(0, -scale) || "0";
  const fracPart = str.slice(-scale);
  // Remove trailing zeros from fraction, keep at least one decimal
  const trimmed = fracPart.replace(/0+$/, "") || "0";
  if (trimmed === "0") {
    return `${sign}${intPart}`;
  }
  return `${sign}${intPart}.${trimmed}`;
}

function calculateVariancePercentage(
  absoluteDelta: string,
  internalQuantity: string
): { value: number | null; exceptional: boolean } {
  if (internalQuantity === "0" || internalQuantity === "0.0") {
    if (absoluteDelta === "0") {
      return { value: 100, exceptional: false };
    }
    return { value: null, exceptional: true };
  }

  const scale = 10;
  const deltaScaled = toScaledBigInt(absoluteDelta, scale);
  const internalScaled = toScaledBigInt(internalQuantity, scale);
  const percent = (deltaScaled * BigInt(10000)) / internalScaled; // basis points
  const value = Number(percent) / 100;
  return { value, exceptional: false };
}

// Financial impact calculation for supported pricing models
function calculateFinancialImpact(
  varianceQuantity: string,
  currency: string,
  priceInfo: { unitAmount?: string; billingInterval?: string } | null
): { impact: string | null; explanation: string | null } {
  if (!priceInfo || !priceInfo.unitAmount) {
    return {
      impact: null,
      explanation:
        "Financial impact unavailable: no unit price found for this meter. Quantity variance is displayed without a dollar estimate.",
    };
  }

  // Simple unit pricing: impact = variance_quantity * unit_amount
  const scale = 10;
  const varianceScaled = toScaledBigInt(varianceQuantity, scale);
  const unitScaled = toScaledBigInt(priceInfo.unitAmount, scale);
  const impactScaled = (varianceScaled * unitScaled) / BigInt(10 ** scale);
  const impact = fromScaledBigInt(impactScaled, 2); // 2 decimal places for currency

  return {
    impact,
    explanation:
      "Financial impact = |variance quantity| × unit price. Based on simple unit pricing model.",
  };
}

export class ReconciliationEngine {
  private config: ReconciliationConfig;

  constructor(config: ReconciliationConfig) {
    this.config = config;
  }

  async run(
    organizationId: string,
    runId: string,
    jobId: string
  ): Promise<ReconciliationRunResult> {
    const db = getDb();
    const errors: string[] = [];
    const results: BucketComparison[] = [];

    // 1. Get Stripe connection for this org/environment
    const connection = await db.query.stripeConnections.findFirst({
      where: and(
        eq(stripeConnections.organizationId, organizationId),
        eq(stripeConnections.environment, this.config.environment)
      ),
    });

    if (!connection) {
      errors.push("Stripe not connected for this environment");
      return this.finalizeRun(
        db,
        runId,
        jobId,
        organizationId,
        results,
        errors
      );
    }

    // 2. Decrypt Stripe key
    let secretKey: string;
    try {
      secretKey = decrypt(connection.encryptedStripeKey);
    } catch (err) {
      errors.push("Failed to decrypt Stripe credential");
      return this.finalizeRun(db, runId, jobId, organizationId, results, errors);
    }

    // 3. Get discovered meters
    const meters = await db.query.stripeMeters.findMany({
      where: and(
        eq(stripeMeters.organizationId, organizationId),
        eq(stripeMeters.environment, this.config.environment)
      ),
    });

    if (meters.length === 0) {
      errors.push("No Stripe meters discovered. Sync meters first.");
      return this.finalizeRun(db, runId, jobId, organizationId, results, errors);
    }

    // 4. Get internal usage snapshots
    const now = new Date();
    const gracePeriodMs = this.config.gracePeriodMinutes * 60 * 1000;
    const provisionalCutoff = new Date(now.getTime() - gracePeriodMs);

    const snapshots = await db.query.usageSnapshots.findMany({
      where: eq(usageSnapshots.organizationId, organizationId),
      orderBy: [asc(usageSnapshots.bucketStart)],
    });

    // 5. Get Stripe prices for financial impact
    const prices = await db.query.stripePrices.findMany({
      where: eq(stripePrices.organizationId, organizationId),
    });

    // 6. Get Stripe customers
    const customers = await db.query.stripeCustomers.findMany({
      where: eq(stripeCustomers.organizationId, organizationId),
    });

    // 7. For each meter, reconcile internal vs Stripe
    for (const meter of meters) {
      if (!meter.isSupported) {
        errors.push(
          `Meter ${meter.stripeMeterId} unsupported: ${meter.unsupportedReason}`
        );
        continue;
      }

      try {
        const meterResults = await this.reconcileMeter(
          db,
          organizationId,
          meter,
          snapshots,
          prices,
          customers,
          secretKey,
          now,
          provisionalCutoff
        );
        results.push(...meterResults);
      } catch (err: any) {
        errors.push(
          `Meter ${meter.stripeMeterId} reconciliation failed: ${err.message}`
        );
      }
    }

    return this.finalizeRun(db, runId, jobId, organizationId, results, errors);
  }

  private async reconcileMeter(
    db: any,
    organizationId: string,
    meter: any,
    snapshots: any[],
    prices: any[],
    customers: any[],
    secretKey: string,
    now: Date,
    provisionalCutoff: Date
  ): Promise<BucketComparison[]> {
    const results: BucketComparison[] = [];

    // Get internal snapshots for this meter's event name
    const meterSnapshots = snapshots.filter(
      (s) => s.meterEventName === meter.eventName
    );

    // Group snapshots by (customer, bucket)
    const snapshotMap = new Map<string, any>();
    for (const s of meterSnapshots) {
      const key = `${s.stripeCustomerId}|${s.bucketStart}`;
      snapshotMap.set(key, s);
    }

    // Get Stripe usage via event summaries
    let stripeUsage: Map<string, { quantity: string; retrievedAt: Date }>;
    try {
      stripeUsage = await stripeUsageRetrieval.getMeterSummaries(
        secretKey,
        meter.stripeMeterId,
        this.config.environment
      );
    } catch (err: any) {
      // API error - mark all buckets as API_ERROR
      const apiErrorResults: BucketComparison[] = [];
      for (const snapshot of meterSnapshots) {
        apiErrorResults.push(this.buildResult(
          organizationId,
          snapshot.stripeCustomerId,
          meter.stripeMeterId,
          meter.eventName,
          new Date(snapshot.bucketStart),
          new Date(snapshot.bucketEnd),
          snapshot.quantity,
          "0",
          null,
          true,
          null,
          null,
          "api_error",
          0,
          null,
          "Stripe API error: unable to retrieve usage summaries"
        ));
      }
      return apiErrorResults;
    }

    // For each snapshot, compare with Stripe
    for (const snapshot of meterSnapshots) {
      const bucketKey = `${snapshot.stripeCustomerId}|${snapshot.bucketStart}`;
      const stripeData = stripeUsage.get(bucketKey);

      const stripeQuantity = stripeData
        ? stripeData.quantity
        : "0";
      const stripeRetrievedAt = stripeData ? stripeData.retrievedAt : null;

      const withinGracePeriod = new Date(snapshot.bucketEnd) > provisionalCutoff;

      // Determine status
      let status: string;
      let reason: string;

      if (!stripeData) {
        if (decimalGt(snapshot.quantity, "0")) {
          status = "missing_stripe_data";
          reason = "Stripe has no usage record for this bucket after grace period";
        } else {
          status = "matched";
          reason = "Both internal and Stripe show zero usage";
        }
      } else if (decimalEq(snapshot.quantity, stripeQuantity)) {
        status = "matched";
        reason = "Internal and Stripe quantities match";
      } else if (decimalLt(stripeQuantity, snapshot.quantity)) {
        status = "under_recorded";
        reason = "Stripe recorded less usage than internal records";
      } else {
        status = "over_recorded";
        reason = "Stripe recorded more usage than internal records";
      }

      // Override to provisional if within grace period
      let isProvisional = false;
      if (withinGracePeriod && status !== "matched") {
        status = "provisional";
        isProvisional = true;
        reason = `Within ${this.config.gracePeriodMinutes}-minute grace period; data may still be finalizing`;
      }

      const delta = decimalSubtract(stripeQuantity, snapshot.quantity);
      const absDelta = decimalAbs(delta);
      const variance = calculateVariancePercentage(absDelta, snapshot.quantity);

      // Financial impact
      const priceInfo = prices.find(
        (p) => p.meterId === meter.stripeMeterId
      );
      const financial = calculateFinancialImpact(
        absDelta,
        "usd",
        priceInfo
      );

      results.push(
        this.buildResult(
          organizationId,
          snapshot.stripeCustomerId,
          meter.stripeMeterId,
          meter.eventName,
          new Date(snapshot.bucketStart),
          new Date(snapshot.bucketEnd),
          snapshot.quantity,
          stripeQuantity,
          variance.value,
          variance.exceptional,
          financial.impact,
          stripeRetrievedAt,
          status,
          isProvisional ? 75 : 95,
          financial.explanation,
          reason
        )
      );
    }

    // Check for Stripe usage that has no internal snapshot (missing internal data)
    for (const [bucketKey, stripeData] of stripeUsage) {
      const [customerId, bucketStartStr] = bucketKey.split("|");
      const existingSnapshot = snapshotMap.get(bucketKey);

      if (!existingSnapshot && decimalGt(stripeData.quantity, "0")) {
        const bucketStart = new Date(bucketStartStr);
        const bucketEnd = new Date(bucketStart.getTime() + 60 * 60 * 1000); // 1 hour default

        const withinGracePeriod = bucketEnd > provisionalCutoff;
        let status: string;
        let reason: string;

        if (withinGracePeriod) {
          status = "provisional";
          reason = "Stripe usage detected but no internal snapshot; within grace period";
        } else {
          status = "missing_internal_data";
          reason = "Stripe has usage but no corresponding internal record after grace period";
        }

        results.push(
          this.buildResult(
            organizationId,
            customerId,
            meter.stripeMeterId,
            meter.eventName,
            bucketStart,
            bucketEnd,
            "0",
            stripeData.quantity,
            null,
            true,
            null,
            stripeData.retrievedAt,
            status,
            withinGracePeriod ? 75 : 90,
            null,
            reason
          )
        );
      }
    }

    return results;
  }

  private buildResult(
    organizationId: string,
    stripeCustomerId: string,
    stripeMeterId: string,
    meterEventName: string,
    bucketStart: Date,
    bucketEnd: Date,
    internalQuantity: string,
    stripeQuantity: string,
    variancePercentage: number | null,
    varianceExceptional: boolean,
    estimatedFinancialImpact: string | null,
    stripeRetrievedAt: Date | null,
    reconciliationStatus: string,
    confidence: number,
    financialExplanation: string | null,
    reconciliationReason: string
  ): BucketComparison {
    const delta = decimalSubtract(stripeQuantity, internalQuantity);
    const absDelta = decimalAbs(delta);

    return {
      stripeCustomerId,
      stripeMeterId,
      meterEventName,
      bucketStart,
      bucketEnd,
      internalQuantity,
      stripeQuantity,
      deltaQuantity: delta,
      absoluteDelta: absDelta,
      variancePercentage: variancePercentage,
      varianceExceptional,
      estimatedFinancialImpact,
      currency: "usd",
      reconciliationStatus,
      confidence,
      stripeRetrievedAt,
      reconciliationReason,
    } as BucketComparison;
  }

  private async finalizeRun(
    db: any,
    runId: string,
    jobId: string,
    organizationId: string,
    results: BucketComparison[],
    errors: string[]
  ): Promise<ReconciliationRunResult> {
    const bucketsCompared = results.length;
    const bucketsMatched = results.filter((r) => r.reconciliationStatus === "matched").length;
    const bucketsDiscrepant = results.filter(
      (r) =>
        r.reconciliationStatus !== "matched" &&
        r.reconciliationStatus !== "provisional" &&
        r.reconciliationStatus !== "pending" &&
        r.reconciliationStatus !== "api_error"
    ).length;
    const bucketsProvisional = results.filter(
      (r) => r.reconciliationStatus === "provisional"
    ).length;

    // Update run
    await db
      .update(reconciliationRuns)
      .set({
        status: errors.length > 0 ? "completed" : "completed",
        bucketsCompared,
        bucketsMatched,
        bucketsDiscrepant,
        bucketsProvisional,
        completedAt: new Date(),
      })
      .where(eq(reconciliationRuns.id, runId));

    // Update job
    await db
      .update(reconciliationJobs)
      .set({
        status: "completed",
        completedAt: new Date(),
        errorMessage: errors.length > 0 ? errors.join("; ") : null,
      })
      .where(eq(reconciliationJobs.id, jobId));

    // Insert results and revisions
    for (const result of results) {
      // Check if a result already exists for this bucket
      const existing = await db.query.reconciliationResults.findFirst({
        where: and(
          eq(reconciliationResults.organizationId, organizationId),
          eq(reconciliationResults.stripeCustomerId, result.stripeCustomerId),
          eq(reconciliationResults.stripeMeterId, result.stripeMeterId),
          eq(reconciliationResults.meterEventName, result.meterEventName),
          eq(reconciliationResults.bucketStart, result.bucketStart),
          eq(reconciliationResults.bucketEnd, result.bucketEnd),
          eq(reconciliationResults.environment, this.config.environment)
        ),
      });

      if (existing && existing.reconciliationStatus !== result.reconciliationStatus) {
        // Create revision record
        await db.insert(reconciliationRevisions).values({
          resultId: existing.id,
          previousStatus: existing.reconciliationStatus,
          newStatus: result.reconciliationStatus,
          reason: result.reconciliationReason,
        });

        // Update existing result
        await db
          .update(reconciliationResults)
          .set({
            internalQuantity: result.internalQuantity,
            stripeQuantity: result.stripeQuantity,
            deltaQuantity: result.deltaQuantity,
            absoluteDelta: result.absoluteDelta,
            variancePercentage: result.variancePercentage,
            estimatedFinancialImpact: result.estimatedFinancialImpact,
            reconciliationStatus: result.reconciliationStatus,
            confidence: result.confidence,
            stripeRetrievedAt: result.stripeRetrievedAt,
            reconciledAt: new Date(),
          })
          .where(eq(reconciliationResults.id, existing.id));
      } else if (!existing) {
        await db.insert(reconciliationResults).values({
          organizationId,
          runId,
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
          confidence: result.confidence,
          stripeRetrievedAt: result.stripeRetrievedAt,
          environment: this.config.environment,
        });
      }
    }

    // Check alert thresholds for discrepant results
    for (const result of results) {
      if (
        result.reconciliationStatus !== "matched" &&
        result.reconciliationStatus !== "provisional" &&
        result.variancePercentage !== null &&
        result.variancePercentage > 0
      ) {
        try {
          await createAlertIfThresholdExceeded(organizationId, result);
        } catch {
          // Alert failure should not fail the reconciliation
        }
      }
    }

    return {
      runId,
      jobId,
      organizationId,
      environment: this.config.environment,
      bucketsCompared,
      bucketsMatched,
      bucketsDiscrepant,
      bucketsProvisional,
      bucketsPending: 0,
      results,
      errors,
    };
  }
}