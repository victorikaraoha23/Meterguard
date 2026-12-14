import { getDb } from "@/lib/db";
import { reconciliationJobs, reconciliationRuns, stripeConnections, organizations } from "@/lib/db/schema";
import { eq, and, sql, desc, asc } from "drizzle-orm";
import { ReconciliationEngine } from "@/lib/reconciliation/engine";

export interface JobResult {
  jobId: string;
  runId: string;
  organizationId: string;
  environment: string;
  status: "completed" | "failed";
  bucketsCompared: number;
  bucketsMatched: number;
  bucketsDiscrepant: number;
  bucketsProvisional: number;
  errors: string[];
}

export class SchedulerService {
  private static runningJobs = new Set<string>();

  static async acquireJobLock(jobId: string): Promise<boolean> {
    if (this.runningJobs.has(jobId)) {
      return false;
    }
    this.runningJobs.add(jobId);
    return true;
  }

  static releaseJobLock(jobId: string): void {
    this.runningJobs.delete(jobId);
  }

  static async runScheduledReconciliation(
    organizationId: string,
    environment: "test" | "live",
    frequency: string
  ): Promise<JobResult | null> {
    const db = getDb();

    // Check entitlements - is this org allowed this frequency?
    const { getEntitlements } = await import("@/lib/db/queries");
    const entitlements = await getEntitlements(organizationId);
    const allowedFrequency = entitlements?.reconciliationFrequency || "daily";

    const frequencyOrder: Record<string, number> = {
      daily: 1,
      hourly: 2,
    };

    if (frequencyOrder[frequency] > frequencyOrder[allowedFrequency]) {
      return null; // Not allowed at this frequency
    }

    // Check for existing running job for this org/environment
    const existingJob = await db.query.reconciliationJobs.findFirst({
      where: and(
        eq(reconciliationJobs.organizationId, organizationId),
        eq(reconciliationJobs.environment, environment),
        sql`${reconciliationJobs.status} IN ('scheduled', 'running')`
      ),
      orderBy: [desc(reconciliationJobs.scheduledAt)],
      direction: "desc",
    });

    if (existingJob) {
      return null; // Already a pending/running job
    }

    const lockKey = `${organizationId}:${environment}`;
    if (!this.acquireJobLock(lockKey)) {
      return null;
    }

    try {
      const [job] = await db.insert(reconciliationJobs).values({
        organizationId,
        status: "running",
        scheduledAt: new Date(),
        startedAt: new Date(),
        environment,
      }).returning();

      const [run] = await db.insert(reconciliationRuns).values({
        organizationId,
        jobId: job.id,
        status: "running",
        startedAt: new Date(),
      }).returning();

      try {
        // Get grace period from entitlements or default
        const gracePeriodMinutes = entitlements?.reconciliationFrequency === "hourly" ? 15 : 60;

        const engine = new ReconciliationEngine({
          gracePeriodMinutes,
          environment,
        });

        const result = await engine.run(organizationId, run.id, job.id);

        return {
          jobId: job.id,
          runId: run.id,
          organizationId,
          environment,
          status: "completed",
          bucketsCompared: result.bucketsCompared,
          bucketsMatched: result.bucketsMatched,
          bucketsDiscrepant: result.bucketsDiscrepant,
          bucketsProvisional: result.bucketsProvisional,
          errors: result.errors,
        };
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

        return {
          jobId: job.id,
          runId: run.id,
          organizationId,
          environment,
          status: "failed",
          bucketsCompared: 0,
          bucketsMatched: 0,
          bucketsDiscrepant: 0,
          bucketsProvisional: 0,
          errors: [err instanceof Error ? err.message : String(err)],
        };
      }
    } finally {
      this.releaseJobLock(lockKey);
    }
  }

  static async runAllDueReconciliations(): Promise<JobResult[]> {
    const db = getDb();
    const results: JobResult[] = [];

    // Get all organizations with Stripe connections
    const orgs = await db.query.organizations.findMany({
      orderBy: [asc(organizations.name)],
    });

    for (const org of orgs) {
      const { getEntitlements } = await import("@/lib/db/queries");
      const entitlements = await getEntitlements(org.id);
      const frequency = entitlements?.reconciliationFrequency || "daily";

      for (const env of ["test", "live"] as const) {
        // Check if Stripe is connected for this environment
        const conn = await db.query.stripeConnections.findFirst({
          where: and(
            eq(stripeConnections.organizationId, org.id),
            eq(stripeConnections.environment, env)
          ),
        });

        if (!conn) continue;

        const result = await this.runScheduledReconciliation(org.id, env, frequency);
        if (result) {
          results.push(result);
        }
      }
    }

    return results;
  }
}