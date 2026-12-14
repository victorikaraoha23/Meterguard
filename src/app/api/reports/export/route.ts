export const runtime = "nodejs";

import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") || "json";
  const orgId = searchParams.get("organizationId") || "demo-org";

  const data = {
    organizationId: orgId,
    exportedAt: new Date().toISOString(),
    meters: [],
    reconciliationResults: [],
    alerts: [],
  };

  if (format === "csv") {
    const csv = "id,type,value,timestamp\n";
    return new NextResponse(csv, {
      headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename=meterguard-export-${orgId}.csv` },
    });
  }

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  try {
    await req.json();
    return NextResponse.json({ success: true, message: "Export initiated" });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "export_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
