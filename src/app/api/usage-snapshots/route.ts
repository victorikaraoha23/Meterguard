export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { usageSnapshots } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { hashToken } from "@/lib/encryption";

const snapshotSchema = z.object({
  stripeCustomerId: z.string().min(1, "stripe_customer_id is required"),
  meterEventName: z.string().min(1, "meter_event_name is required"),
  bucketStart: z.string().datetime("Invalid bucket_start"),
  bucketEnd: z.string().datetime("Invalid bucket_end"),
  quantity: z.preprocess((val) => Number(val), z.number().min(0, "Quantity must not be negative")),
  source: z.string().min(1, "source is required"),
});

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");

    if (!orgId)    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId is required" } }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member)    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a member" } }, { status: 403 });

    const snapshots = await getDb().query.usageSnapshots.findMany({
      where: eq(usageSnapshots.organizationId, orgId),
      orderBy: [asc(usageSnapshots.createdAt)],
      limit: 100,
    });

    return NextResponse.json({ snapshots });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list snapshots" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getSessionTokenFromRequest(req);

    let orgId: string | null = null;

    if (authHeader?.startsWith("Bearer ")) {
      const rawKey = authHeader.substring(7);
      const keyHash = hashToken(rawKey);
      const { getIngestionKeyByHash } = await import("@/lib/db/queries");
      const key = await getIngestionKeyByHash(keyHash);
      if (!key || key.revokedAt) {
        return NextResponse.json({ error: { code: "INVALID_INPUT", message: "Invalid or revoked API key" } }, { status: 401 });
      }
      orgId = key.organizationId;
      await getDb().query.ingestionApiKeys; // touch
    } else if (token) {
      const session = verifySessionToken(token);
      if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
      const { searchParams } = new URL(req.url);
      orgId = searchParams.get("organizationId");
      if (!orgId)    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId is required" } }, { status: 400 });
      const member = await getMember(orgId, session.userId);
      if (!member)    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a member" } }, { status: 403 });
    } else {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const body = await req.json();
    const { idempotencyKey, snapshots } = body;

    if (!snapshots || !Array.isArray(snapshots)) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "snapshots array is required" } }, { status: 400 });
    }

    // Idempotency check
    if (idempotencyKey) {
      const { getIngestionBatchByIdempotency } = await import("@/lib/db/queries");
      const existing = await getIngestionBatchByIdempotency(orgId!, idempotencyKey);
      if (existing) {
        return NextResponse.json({ error: { code: "DUPLICATE", message: "Duplicate idempotency key", field: "batchId" } }, { status: 409 });
      }
    }

    const environment = body.environment || "test";

    const { createIngestionBatch, createUsageSnapshot } = await import("@/lib/db/queries");

    const [batch] = await createIngestionBatch(orgId!, {
      idempotencyKey: idempotencyKey || `batch_${Date.now()}`,
    });

    let successCount = 0;
    let errorCount = 0;
    const errors: any[] = [];

    for (const snapshot of snapshots) {
      try {
        const parsed = snapshotSchema.parse(snapshot);
        if (new Date(parsed.bucketEnd) <= new Date(parsed.bucketStart)) {
          throw new Error("bucket_end must be after bucket_start");
        }
        await createUsageSnapshot(orgId!, {
          stripeCustomerId: parsed.stripeCustomerId,
          meterEventName: parsed.meterEventName,
          bucketStart: new Date(parsed.bucketStart),
          bucketEnd: new Date(parsed.bucketEnd),
          quantity: String(parsed.quantity),
          source: parsed.source,
          environment: environment as "test" | "live",
          ingestionBatchId: batch.id,
        });
        successCount++;
      } catch (err) {
        errorCount++;
        errors.push({ snapshot, error: err instanceof Error ? err.message : String(err) });
      }
    }

    const { updateIngestionBatch } = await import("@/lib/db/queries");
    await updateIngestionBatch(batch.id, {
      status: errorCount > 0 && successCount === 0 ? "failed" : errorCount > 0 ? "partial" : "completed",
      snapshotCount: successCount,
      errorCount,
      completedAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      batchId: batch.id,
      successCount,
      errorCount,
      errors: errors.slice(0, 10),
    }, { status: errorCount > 0 && successCount === 0 ? 400 : 201 });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Ingestion failed" } }, { status: 500 });
  }
}