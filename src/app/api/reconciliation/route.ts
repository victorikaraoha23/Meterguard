import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { reconciliationJobs, reconciliationRuns } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";

const jobSchema = z.object({
  organizationId: z.string().min(1),
  environment: z.enum(["test", "live"]).default("test"),
  manual: z.boolean().default(false),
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
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Failed to list runs" }, { status: 500 });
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

    const [job] = await getDb().insert(reconciliationJobs).values({
      organizationId: data.organizationId,
      status: "scheduled",
      scheduledAt: new Date(),
      environment: data.environment,
    }).returning();

    const [run] = await getDb().insert(reconciliationRuns).values({
      organizationId: data.organizationId,
      jobId: job.id,
      status: "scheduled",
    }).returning();

    // Trigger actual reconciliation asynchronously (fire-and-forget for now)
    // In production, this would be queued to a background worker
    void runReconciliation(job.id, data.organizationId, data.environment);

    return NextResponse.json({ jobId: job.id, runId: run.id, status: "scheduled" }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Failed to start reconciliation" }, { status: 500 });
  }
}

async function runReconciliation(jobId: string, orgId: string, environment: "test" | "live") {
  try {
    await getDb().update(reconciliationJobs).set({ status: "running", startedAt: new Date() }).where(eq(reconciliationJobs.id, jobId));
    await getDb().update(reconciliationRuns).set({ status: "running", startedAt: new Date() }).where(eq(reconciliationRuns.jobId, jobId));

    // Placeholder: actual reconciliation logic runs here
    // This compares usage_snapshots against Stripe meter event summaries

    await getDb().update(reconciliationJobs).set({ status: "completed", completedAt: new Date() }).where(eq(reconciliationJobs.id, jobId));
    await getDb().update(reconciliationRuns).set({ status: "completed", completedAt: new Date() }).where(eq(reconciliationRuns.jobId, jobId));
  } catch (err: any) {
    await getDb().update(reconciliationJobs).set({ status: "failed", errorMessage: err.message, completedAt: new Date() }).where(eq(reconciliationJobs.id, jobId));
    await getDb().update(reconciliationRuns).set({ status: "failed", completedAt: new Date() }).where(eq(reconciliationRuns.jobId, jobId));
  }
}