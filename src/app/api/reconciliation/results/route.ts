export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId") || "demo-org";
    const results = (await db.select().from(require("@/lib/db/schema").reconciliationResults).where(require("drizzle-orm").eq(require("@/lib/db/schema").reconciliationResults.organizationId, orgId))) as any[];
    return NextResponse.json({ results });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "results_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}
