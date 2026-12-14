export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { reconciliationJobs, reconciliationRuns } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { ReconciliationEngine } from "@/lib/reconciliation/engine";

const jobSchema = z.object({
  organizationId: z.string().min(1),
  environment: z.enum(["test", "live"]).default("test"),
  manual: z.boolean().default(false),
  gracePeriodMinutes: z.number().min(0).max(10080).default(60),
});

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");

    if (!orgId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const { getReconciliationRuns } = await import("@/lib/db/queries");
    const runs = await getReconciliationRuns(orgId, 50);

    return NextResponse.json({ runs });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list runs" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = jobSchema.parse(body);

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(data.organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    const db = getDb();

    const [job] = await db.insert(reconciliationJobs).values({
      organizationId: data.organizationId,
      status: "running",
      scheduledAt: new Date(),
      startedAt: new Date(),
      environment: data.environment,
    }).returning();

    const [run] = await db.insert(reconciliationRuns).values({
      organizationId: data.organizationId,
      jobId: job.id,
      status: "running",
      startedAt: new Date(),
    }).returning();

    try {
      const engine = new ReconciliationEngine({
        gracePeriodMinutes: data.gracePeriodMinutes,
        environment: data.environment as "test" | "live",
      });

      const result = await engine.run(data.organizationId, run.id, job.id);

      return NextResponse.json({
        jobId: job.id,
        runId: run.id,
        status: "completed",
        bucketsCompared: result.bucketsCompared,
        bucketsMatched: result.bucketsMatched,
        bucketsDiscrepant: result.bucketsDiscrepant,
        bucketsProvisional: result.bucketsProvisional,
        errors: result.errors,
      }, { status: 201 });
    } catch (err) {
      await db.update(reconciliationJobs).set({
        status: "failed",
        errorMessage: err instanceof Error ? err.message : String(err),
        completedAt: new Date(),
      }).where(eq(reconciliationJobs.id, job.id));

      await db.update(reconciliationRuns).set({
        status: "failed",
        completedAt: new Date(),
      }).where(eq(reconciliationRuns.id, run.id));

      return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) } }, { status: 500 });
    }
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to start reconciliation" } }, { status: 500 });
  }
}