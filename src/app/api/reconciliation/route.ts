import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const jobSchema = z.object({
  organizationId: z.string(),
  stripeMeterId: z.string(),
  environment: z.enum(["test", "live"]).default("test"),
});

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const body = await req.json();
    const data = jobSchema.parse(body);

    const [job] = await db.insert(require("@/lib/db/schema").reconciliationJobs).values({
      id: generateId(),
      organizationId: data.organizationId,
      stripeMeterId: data.stripeMeterId,
      environment: data.environment,
      status: "pending",
    }).returning();

    return NextResponse.json({ job }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "job_create_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}

export async function GET(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId") || "demo-org";
    const jobs = (await db.select().from(require("@/lib/db/schema").reconciliationJobs).where(require("drizzle-orm").eq(require("@/lib/db/schema").reconciliationJobs.organizationId, orgId))) as any[];
    return NextResponse.json({ jobs });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "jobs_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 18);
}
