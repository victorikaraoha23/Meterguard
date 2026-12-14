export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { reconciliationResults } from "@/lib/db/schema";
import { eq, and, gte, lt, desc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");
    const format = searchParams.get("format") || "json";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!orgId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const db = getDb();
    const conditions = [eq(reconciliationResults.organizationId, orgId)];

    if (startDate) conditions.push(gte(reconciliationResults.reconciledAt, new Date(startDate)));
    if (endDate) conditions.push(lt(reconciliationResults.reconciledAt, new Date(endDate)));

    const results = await db.query.reconciliationResults.findMany({
      where: and(...conditions),
      orderBy: [desc(reconciliationResults.reconciledAt)],
    });

    if (format === "csv") {
      const headers = [
        "Customer ID",
        "Meter ID",
        "Event Name",
        "Bucket Start",
        "Bucket End",
        "Internal Quantity",
        "Stripe Quantity",
        "Delta Quantity",
        "Absolute Delta",
        "Variance %",
        "Estimated Financial Impact",
        "Currency",
        "Status",
        "Reconciled At",
      ];

      const rows = results.map((r) => [
        escapeCsv(r.stripeCustomerId),
        escapeCsv(r.stripeMeterId),
        escapeCsv(r.meterEventName),
        escapeCsv(r.bucketStart?.toISOString() || ""),
        escapeCsv(r.bucketEnd?.toISOString() || ""),
        escapeCsv(r.internalQuantity?.toString() || "0"),
        escapeCsv(r.stripeQuantity?.toString() || "0"),
        escapeCsv(r.deltaQuantity?.toString() || "0"),
        escapeCsv(r.absoluteDelta?.toString() || "0"),
        escapeCsv(r.variancePercentage?.toString() || "N/A"),
        escapeCsv(r.estimatedFinancialImpact?.toString() || "N/A"),
        escapeCsv(r.currency || "usd"),
        escapeCsv(r.reconciliationStatus),
        escapeCsv(r.reconciledAt?.toISOString() || ""),
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="meterguard-reconciliation-${orgId}-${Date.now()}.csv"`,
        },
      });
    }

    // JSON format
    const jsonContent = JSON.stringify(
      {
        organizationId: orgId,
        exportedAt: new Date().toISOString(),
        recordCount: results.length,
        results: results.map((r) => ({
          stripeCustomerId: r.stripeCustomerId,
          stripeMeterId: r.stripeMeterId,
          meterEventName: r.meterEventName,
          bucketStart: r.bucketStart,
          bucketEnd: r.bucketEnd,
          internalQuantity: r.internalQuantity,
          stripeQuantity: r.stripeQuantity,
          deltaQuantity: r.deltaQuantity,
          absoluteDelta: r.absoluteDelta,
          variancePercentage: r.variancePercentage,
          estimatedFinancialImpact: r.estimatedFinancialImpact,
          currency: r.currency,
          reconciliationStatus: r.reconciliationStatus,
          confidence: r.confidence,
          stripeRetrievedAt: r.stripeRetrievedAt,
          reconciledAt: r.reconciledAt,
        })),
      },
      null,
      2
    );

    return new NextResponse(jsonContent, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="meterguard-reconciliation-${orgId}-${Date.now()}.json"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Export failed" } }, { status: 500 });
  }
}