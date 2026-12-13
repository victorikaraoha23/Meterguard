import { describe, it, expect } from "vitest";

// --- Variance calculation ---

function calculateDelta(stripeQty: number, internalQty: number): number {
  return stripeQty - internalQty;
}

function calculateAbsoluteDelta(delta: number): number {
  return Math.abs(delta);
}

function calculateVariancePercentage(
  absoluteDelta: number,
  internalQty: number
): { value: number | null; exceptional: boolean } {
  if (internalQty === 0) {
    if (absoluteDelta === 0) return { value: 100, exceptional: false };
    return { value: null, exceptional: true };
  }
  return { value: (absoluteDelta / Math.abs(internalQty)) * 100, exceptional: false };
}

// --- Aggregation formulas ---

function aggregateSUM(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

function aggregateCOUNT(events: any[]): number {
  return events.length;
}

function aggregateLAST(events: any[]): number | null {
  if (events.length === 0) return null;
  return events[events.length - 1].value;
}

// --- Status classification ---

function classifyStatus(
  internalQty: number,
  stripeQty: number,
  stripeDataAvailable: boolean,
  internalDataAvailable: boolean,
  withinGracePeriod: boolean
): string {
  if (!stripeDataAvailable) return "api_error";
  if (!internalDataAvailable && stripeQty > 0) return "missing_internal_data";
  if (internalDataAvailable && stripeQty === 0 && !stripeDataAvailable) return "missing_stripe_data";
  if (withinGracePeriod) return "provisional";
  if (stripeQty === internalQty) return "matched";
  if (stripeQty < internalQty) return "under_recorded";
  return "over_recorded";
}

describe("variance calculation", () => {
  it("handles perfect parity", () => {
    expect(calculateDelta(1000, 1000)).toBe(0);
    expect(calculateAbsoluteDelta(0)).toBe(0);
  });

  it("handles under-recording (stripe < internal)", () => {
    expect(calculateDelta(950, 1000)).toBe(-50);
    expect(calculateAbsoluteDelta(-50)).toBe(50);
  });

  it("handles over-recording (stripe > internal)", () => {
    expect(calculateDelta(1050, 1000)).toBe(50);
    expect(calculateAbsoluteDelta(50)).toBe(50);
  });

  it("handles zero denominator - both zero", () => {
    const result = calculateVariancePercentage(0, 0);
    expect(result.value).toBe(100);
    expect(result.exceptional).toBe(false);
  });

  it("handles zero denominator - internal zero, stripe nonzero", () => {
    const result = calculateVariancePercentage(100, 0);
    expect(result.value).toBeNull();
    expect(result.exceptional).toBe(true);
  });

  it("calculates variance percentage", () => {
    const result = calculateVariancePercentage(50, 1000);
    expect(result.value).toBe(5);
    expect(result.exceptional).toBe(false);
  });
});

describe("aggregation formulas", () => {
  it("SUM adds all values", () => {
    expect(aggregateSUM([100, 200, 300])).toBe(600);
    expect(aggregateSUM([])).toBe(0);
  });

  it("COUNT counts events", () => {
    expect(aggregateCOUNT([{ id: 1 }, { id: 2 }, { id: 3 }])).toBe(3);
    expect(aggregateCOUNT([])).toBe(0);
  });

  it("LAST returns final event value", () => {
    const events = [
      { id: 1, value: 100 },
      { id: 2, value: 250 },
      { id: 3, value: 175 },
    ];
    expect(aggregateLAST(events)).toBe(175);
    expect(aggregateLAST([])).toBeNull();
  });
});

describe("status classification", () => {
  it("classifies matched", () => {
    expect(classifyStatus(1000, 1000, true, true, false)).toBe("matched");
  });

  it("classifies under_recorded", () => {
    expect(classifyStatus(1000, 950, true, true, false)).toBe("under_recorded");
  });

  it("classifies over_recorded", () => {
    expect(classifyStatus(950, 1000, true, true, false)).toBe("over_recorded");
  });

  it("classifies missing_internal_data", () => {
    expect(classifyStatus(0, 1000, true, false, false)).toBe("missing_internal_data");
  });

  it("classifies api_error when stripe unavailable", () => {
    expect(classifyStatus(1000, 0, false, true, false)).toBe("api_error");
  });

  it("classifies provisional within grace period", () => {
    expect(classifyStatus(1000, 950, true, true, true)).toBe("provisional");
  });
});