export type AggregationFormula = "SUM" | "COUNT" | "LAST";
export type ReconciliationStatus =
  | "matched"
  | "under_recorded"
  | "over_recorded"
  | "missing_internal_data"
  | "missing_stripe_data"
  | "provisional"
  | "pending"
  | "api_error"
  | "unsupported_configuration"
  | "investigation_required";

export interface ReconciliationInput {
  stripeCustomerId: string;
  stripeMeterId: string;
  meterEventName: string;
  bucketStart: Date;
  bucketEnd: Date;
  internalQuantity: number;
  stripeQuantity: number;
  aggregationFormula: AggregationFormula;
  gracePeriodMinutes: number;
}

export interface ReconciliationResult {
  stripeCustomerId: string;
  stripeMeterId: string;
  meterEventName: string;
  bucketStart: Date;
  bucketEnd: Date;
  internalQuantity: number;
  stripeQuantity: number;
  deltaQuantity: number;
  variancePercentage: number | null;
  reconciliationStatus: ReconciliationStatus;
  financialImpact: number | null;
  gracePeriodExpired: boolean;
}

const SUPPORTED_AGGREGATIONS: AggregationFormula[] = ["SUM", "COUNT", "LAST"];

export function reconcile(input: ReconciliationInput): ReconciliationResult {
  if (!SUPPORTED_AGGREGATIONS.includes(input.aggregationFormula)) {
    return {
      stripeCustomerId: input.stripeCustomerId,
      stripeMeterId: input.stripeMeterId,
      meterEventName: input.meterEventName,
      bucketStart: input.bucketStart,
      bucketEnd: input.bucketEnd,
      internalQuantity: input.internalQuantity,
      stripeQuantity: input.stripeQuantity,
      deltaQuantity: 0,
      variancePercentage: null,
      reconciliationStatus: "unsupported_configuration",
      financialImpact: null,
      gracePeriodExpired: false,
    };
  }

  const deltaQuantity = input.internalQuantity - input.stripeQuantity;
  const variancePercentage =
    input.stripeQuantity !== 0 ? (deltaQuantity / input.stripeQuantity) * 100 : null;

  const graceCutoff = new Date(input.bucketEnd.getTime() + input.gracePeriodMinutes * 60 * 1000);
  const gracePeriodExpired = new Date() > graceCutoff;

  let status: ReconciliationStatus;
  let financialImpact: number | null = null;

  if (deltaQuantity === 0) {
    status = "matched";
  } else if (!gracePeriodExpired) {
    status = "provisional";
  } else if (deltaQuantity > 0) {
    status = "under_recorded";
    financialImpact = deltaQuantity;
  } else if (deltaQuantity < 0) {
    status = "over_recorded";
    financialImpact = deltaQuantity;
  } else {
    status = "investigation_required";
  }

  return {
    stripeCustomerId: input.stripeCustomerId,
    stripeMeterId: input.stripeMeterId,
    meterEventName: input.meterEventName,
    bucketStart: input.bucketStart,
    bucketEnd: input.bucketEnd,
    internalQuantity: input.internalQuantity,
    stripeQuantity: input.stripeQuantity,
    deltaQuantity,
    variancePercentage: variancePercentage ? Math.round(variancePercentage * 100) / 100 : null,
    reconciliationStatus: status,
    financialImpact,
    gracePeriodExpired,
  };
}

export function batchReconcile(inputs: ReconciliationInput[]): ReconciliationResult[] {
  return inputs.map(reconcile);
}
