import { describe, it, expect } from "vitest";
import { reconcile, batchReconcile } from "@/lib/reconciliation/engine";

describe("reconciliation engine", () => {
  it("matches when quantities are equal", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-13T00:00:00Z"),
      bucketEnd: new Date("2026-12-13T01:00:00Z"),
      internalQuantity: 100,
      stripeQuantity: 100,
      aggregationFormula: "SUM",
      gracePeriodMinutes: 60,
    });
    expect(result.reconciliationStatus).toBe("matched");
    expect(result.deltaQuantity).toBe(0);
  });

  it("detects under-recorded usage", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-13T00:00:00Z"),
      bucketEnd: new Date("2026-12-13T01:00:00Z"),
      internalQuantity: 120,
      stripeQuantity: 100,
      aggregationFormula: "SUM",
      gracePeriodMinutes: 0,
    });
    expect(result.reconciliationStatus).toBe("under_recorded");
    expect(result.deltaQuantity).toBe(20);
  });

  it("detects over-recorded usage", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-13T00:00:00Z"),
      bucketEnd: new Date("2026-12-13T01:00:00Z"),
      internalQuantity: 80,
      stripeQuantity: 100,
      aggregationFormula: "SUM",
      gracePeriodMinutes: 0,
    });
    expect(result.reconciliationStatus).toBe("over_recorded");
    expect(result.deltaQuantity).toBe(-20);
  });

  it("marks as provisional during grace period", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-20T00:00:00Z"),
      bucketEnd: new Date("2026-12-20T01:00:00Z"),
      internalQuantity: 120,
      stripeQuantity: 100,
      aggregationFormula: "SUM",
      gracePeriodMinutes: 1440,
    });
    expect(result.reconciliationStatus).toBe("provisional");
  });

  it("flags unsupported aggregation", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-13T00:00:00Z"),
      bucketEnd: new Date("2026-12-13T01:00:00Z"),
      internalQuantity: 100,
      stripeQuantity: 100,
      aggregationFormula: "AVG" as any,
      gracePeriodMinutes: 0,
    });
    expect(result.reconciliationStatus).toBe("unsupported_configuration");
  });

  it("calculates variance percentage", () => {
    const result = reconcile({
      stripeCustomerId: "cus_1",
      stripeMeterId: "meter_1",
      meterEventName: "api_requests",
      bucketStart: new Date("2026-12-13T00:00:00Z"),
      bucketEnd: new Date("2026-12-13T01:00:00Z"),
      internalQuantity: 150,
      stripeQuantity: 100,
      aggregationFormula: "SUM",
      gracePeriodMinutes: 0,
    });
    expect(result.variancePercentage).toBe(50);
  });

  it("batch reconciles multiple inputs", () => {
    const results = batchReconcile([
      {
        stripeCustomerId: "cus_1",
        stripeMeterId: "meter_1",
        meterEventName: "api_requests",
        bucketStart: new Date("2026-12-13T00:00:00Z"),
        bucketEnd: new Date("2026-12-13T01:00:00Z"),
        internalQuantity: 100,
        stripeQuantity: 100,
        aggregationFormula: "SUM",
        gracePeriodMinutes: 0,
      },
      {
        stripeCustomerId: "cus_2",
        stripeMeterId: "meter_1",
        meterEventName: "api_requests",
        bucketStart: new Date("2026-12-13T00:00:00Z"),
        bucketEnd: new Date("2026-12-13T01:00:00Z"),
        internalQuantity: 200,
        stripeQuantity: 150,
        aggregationFormula: "SUM",
        gracePeriodMinutes: 0,
      },
    ]);
    expect(results).toHaveLength(2);
    expect(results[0].reconciliationStatus).toBe("matched");
    expect(results[1].reconciliationStatus).toBe("under_recorded");
  });
});
