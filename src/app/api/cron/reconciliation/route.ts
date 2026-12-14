export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { batchReconcile, type ReconciliationInput } from "@/lib/reconciliation/engine";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const body = await req.json();
    const { organizationId, inputs } = body;

    if (!organizationId || !inputs || !Array.isArray(inputs)) {
      return NextResponse.json({ error: { code: "invalid_input", message: "organizationId and inputs array required" } }, { status: 400 });
    }

    const results = batchReconcile(inputs as ReconciliationInput[]);

    const saved = await Promise.all(results.map((r) =>
      db.insert(require("@/lib/db/schema").reconciliationResults).values({
        id: Math.random().toString(36).substring(2, 18),
        organizationId: r.stripeCustomerId,
        stripeCustomerId: r.stripeCustomerId,
        stripeMeterId: r.stripeMeterId,
        meterEventName: r.meterEventName,
        bucketStart: r.bucketStart,
        bucketEnd: r.bucketEnd,
        internalQuantity: r.internalQuantity.toString(),
        stripeQuantity: r.stripeQuantity.toString(),
        deltaQuantity: r.deltaQuantity.toString(),
        variancePercentage: r.variancePercentage?.toString() ?? null,
        reconciliationStatus: r.reconciliationStatus,
        financialImpact: r.financialImpact?.toString() ?? null,
      })
    ));

    return NextResponse.json({ results: saved });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "reconciliation_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}
