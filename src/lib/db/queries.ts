import { getDb } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { eq, and, gte, lt, desc, count } from "drizzle-orm";

// ===== Tenant-scoped organization access =====

export function getOrganizationById(orgId: string) {
  return getDb().query.organizations.findFirst({ where: eq(schema.organizations.id, orgId) });
}

export function getOrganizationBySlug(slug: string) {
  return getDb().query.organizations.findFirst({ where: eq(schema.organizations.slug, slug) });
}

export function createOrganization(data: { name: string; slug: string }) {
  return getDb().insert(schema.organizations).values(data).returning();
}

export function updateOrganization(orgId: string, data: Partial<{ name: string; slug: string; plan: string }>) {
  return getDb().update(schema.organizations).set({ ...data, updatedAt: new Date() }).where(eq(schema.organizations.id, orgId)).returning();
}

// ===== Members =====

export function getMembersByOrganization(orgId: string) {
  return getDb().query.organizationMembers.findMany({
    where: eq(schema.organizationMembers.organizationId, orgId),
    with: { user: true },
  } as any);
}

export function getMember(orgId: string, userId: string) {
  return getDb().query.organizationMembers.findFirst({
    where: and(eq(schema.organizationMembers.organizationId, orgId), eq(schema.organizationMembers.userId, userId)),
  });
}

export function addMember(orgId: string, userId: string, role: string) {
  return getDb().insert(schema.organizationMembers).values({ organizationId: orgId, userId, role }).returning();
}

export function removeMember(orgId: string, userId: string) {
  return getDb().delete(schema.organizationMembers).where(and(eq(schema.organizationMembers.organizationId, orgId), eq(schema.organizationMembers.userId, userId)));
}

export function updateMemberRole(orgId: string, userId: string, role: string) {
  return getDb().update(schema.organizationMembers).set({ role }).where(and(eq(schema.organizationMembers.organizationId, orgId), eq(schema.organizationMembers.userId, userId))).returning();
}

// ===== Stripe Connections =====

export function getStripeConnection(orgId: string, environment: "test" | "live") {
  return getDb().query.stripeConnections.findFirst({
    where: and(eq(schema.stripeConnections.organizationId, orgId), eq(schema.stripeConnections.environment, environment)),
  });
}

export function createOrUpdateStripeConnection(orgId: string, data: {
  encryptedStripeKey: string;
  environment: "test" | "live";
  stripeAccountId?: string;
}) {
  const existing = getStripeConnection(orgId, data.environment);
  // Upsert handled by caller; here we just insert or update
  void existing;
  return getDb().insert(schema.stripeConnections).values({
    organizationId: orgId,
    encryptedStripeKey: data.encryptedStripeKey,
    environment: data.environment,
    stripeAccountId: data.stripeAccountId ?? null,
    lastConnectedAt: new Date(),
    updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: [schema.stripeConnections.organizationId, schema.stripeConnections.environment],
    set: {
      encryptedStripeKey: data.encryptedStripeKey,
      stripeAccountId: data.stripeAccountId ?? null,
      lastConnectedAt: new Date(),
      updatedAt: new Date(),
    },
  }).returning();
}

export function updateStripeSync(orgId: string, environment: "test" | "live") {
  return getDb().update(schema.stripeConnections)
    .set({ lastSyncAt: new Date(), updatedAt: new Date() })
    .where(and(eq(schema.stripeConnections.organizationId, orgId), eq(schema.stripeConnections.environment, environment)))
    .returning();
}

export function deleteStripeConnection(orgId: string, environment: "test" | "live") {
  return getDb().delete(schema.stripeConnections).where(and(eq(schema.stripeConnections.organizationId, orgId), eq(schema.stripeConnections.environment, environment)));
}

// ===== Stripe Meters =====

export function getMetersByOrganization(orgId: string, environment?: "test" | "live") {
  const conditions = [eq(schema.stripeMeters.organizationId, orgId)];
  if (environment) conditions.push(eq(schema.stripeMeters.environment, environment));
  return getDb().query.stripeMeters.findMany({ where: and(...conditions) });
}

export function getMeterById(orgId: string, meterId: string) {
  return getDb().query.stripeMeters.findFirst({ where: and(eq(schema.stripeMeters.id, meterId), eq(schema.stripeMeters.organizationId, orgId)) });
}

export function upsertStripeMeter(orgId: string, data: {
  stripeMeterId: string;
  displayName: string;
  eventName: string;
  status: string;
  aggregationFormula: string;
  customerMapping?: string;
  valueSettings?: string;
  eventTimeWindow?: string;
  createdAtStripe?: Date;
  updatedAtStripe?: Date;
  environment: "test" | "live";
  isSupported: boolean;
  unsupportedReason?: string;
}) {
  return getDb().insert(schema.stripeMeters).values({
    organizationId: orgId,
    ...data,
    lastSyncedAt: new Date(),
  }).onConflictDoUpdate({
    target: [schema.stripeMeters.organizationId, schema.stripeMeters.stripeMeterId, schema.stripeMeters.environment],
    set: {
      displayName: data.displayName,
      eventName: data.eventName,
      status: data.status,
      aggregationFormula: data.aggregationFormula,
      customerMapping: data.customerMapping ?? null,
      valueSettings: data.valueSettings ?? null,
      eventTimeWindow: data.eventTimeWindow ?? null,
      createdAtStripe: data.createdAtStripe ?? null,
      updatedAtStripe: data.updatedAtStripe ?? null,
      lastSyncedAt: new Date(),
      isSupported: data.isSupported,
      unsupportedReason: data.unsupportedReason ?? null,
    },
  }).returning();
}

// ===== Stripe Customers =====

export function getStripeCustomers(orgId: string, environment?: "test" | "live") {
  const conditions = [eq(schema.stripeCustomers.organizationId, orgId)];
  if (environment) conditions.push(eq(schema.stripeCustomers.environment, environment));
  return getDb().query.stripeCustomers.findMany({ where: and(...conditions) });
}

export function upsertStripeCustomer(orgId: string, stripeCustomerId: string, environment: "test" | "live", createdAtStripe?: Date) {
  return getDb().insert(schema.stripeCustomers).values({
    organizationId: orgId,
    stripeCustomerId,
    environment,
    createdAtStripe: createdAtStripe ?? null,
  }).onConflictDoNothing().returning();
}

// ===== Usage Snapshots =====

export function createUsageSnapshot(orgId: string, data: {
  stripeCustomerId: string;
  meterEventName: string;
  bucketStart: Date;
  bucketEnd: Date;
  quantity: string;
  source: string;
  environment: "test" | "live";
  ingestionBatchId?: string;
}) {
  return getDb().insert(schema.usageSnapshots).values({
    organizationId: orgId,
    ...data,
  }).returning();
}

export function getUsageSnapshots(orgId: string, options?: {
  customerId?: string;
  eventName?: string;
  bucketStart?: Date;
  bucketEnd?: Date;
  environment?: "test" | "live";
  limit?: number;
  offset?: number;
}) {
  const conditions = [eq(schema.usageSnapshots.organizationId, orgId)];
  if (options?.customerId) conditions.push(eq(schema.usageSnapshots.stripeCustomerId, options.customerId));
  if (options?.eventName) conditions.push(eq(schema.usageSnapshots.meterEventName, options.eventName));
  if (options?.bucketStart) conditions.push(gte(schema.usageSnapshots.bucketStart, options.bucketStart));
  if (options?.bucketEnd) conditions.push(lt(schema.usageSnapshots.bucketEnd, options.bucketEnd));
  if (options?.environment) conditions.push(eq(schema.usageSnapshots.environment, options.environment));

  return getDb().query.usageSnapshots.findMany({
    where: and(...conditions),
    orderBy: [desc(schema.usageSnapshots.createdAt)],
    limit: options?.limit,
    offset: options?.offset,
  });
}

// ===== Reconciliation =====

export function getReconciliationResults(orgId: string, options?: {
  customerId?: string;
  meterId?: string;
  status?: string;
  environment?: "test" | "live";
  limit?: number;
  offset?: number;
}) {
  const conditions = [eq(schema.reconciliationResults.organizationId, orgId)];
  if (options?.customerId) conditions.push(eq(schema.reconciliationResults.stripeCustomerId, options.customerId));
  if (options?.meterId) conditions.push(eq(schema.reconciliationResults.stripeMeterId, options.meterId));
  if (options?.status) conditions.push(eq(schema.reconciliationResults.reconciliationStatus, options.status));
  if (options?.environment) conditions.push(eq(schema.reconciliationResults.environment, options.environment));

  return getDb().query.reconciliationResults.findMany({
    where: and(...conditions),
    orderBy: [desc(schema.reconciliationResults.reconciledAt)],
    limit: options?.limit,
    offset: options?.offset,
  });
}

export function createReconciliationResult(orgId: string, data: {
  runId: string;
  stripeCustomerId: string;
  stripeMeterId: string;
  meterEventName: string;
  bucketStart: Date;
  bucketEnd: Date;
  internalQuantity: string;
  stripeQuantity: string;
  deltaQuantity: string;
  absoluteDelta: string;
  variancePercentage?: string;
  estimatedFinancialImpact?: string;
  currency?: string;
  reconciliationStatus: string;
  confidence?: string;
  stripeRetrievedAt?: Date;
  environment: "test" | "live";
}) {
  return getDb().insert(schema.reconciliationResults).values({
    organizationId: orgId,
    ...data,
  }).returning();
}

export function getReconciliationRuns(orgId: string, limit = 50) {
  return getDb().query.reconciliationRuns.findMany({
    where: eq(schema.reconciliationRuns.organizationId, orgId),
    orderBy: [desc(schema.reconciliationRuns.startedAt)],
    limit,
    with: { job: true },
  } as any);
}

// ===== Alert Rules =====

export function getAlertRules(orgId: string) {
  return getDb().query.alertRules.findMany({ where: eq(schema.alertRules.organizationId, orgId) });
}

export function createAlertRule(orgId: string, data: {
  name: string;
  type: string;
  threshold: string;
  channel: "email" | "slack";
  cooldownMinutes?: number;
}) {
  return getDb().insert(schema.alertRules).values({
    organizationId: orgId,
    ...data,
    cooldownMinutes: data.cooldownMinutes ?? 60,
  }).returning();
}

// ===== Ingestion API Keys =====

export function getIngestionKeys(orgId: string) {
  return getDb().query.ingestionApiKeys.findMany({ where: eq(schema.ingestionApiKeys.organizationId, orgId) });
}

export function createIngestionKey(orgId: string, data: { name: string; keyPrefix: string; keyHash: string }) {
  return getDb().insert(schema.ingestionApiKeys).values({ organizationId: orgId, ...data }).returning();
}

export function getIngestionKeyByHash(keyHash: string) {
  return getDb().query.ingestionApiKeys.findFirst({ where: eq(schema.ingestionApiKeys.keyHash, keyHash) });
}

export function updateIngestionKeyLastUsed(keyId: string) {
  return getDb().update(schema.ingestionApiKeys).set({ lastUsedAt: new Date() }).where(eq(schema.ingestionApiKeys.id, keyId)).returning();
}

export function revokeIngestionKey(keyId: string) {
  return getDb().update(schema.ingestionApiKeys).set({ revokedAt: new Date() }).where(eq(schema.ingestionApiKeys.id, keyId)).returning();
}

// ===== Ingestion Batches =====

export function createIngestionBatch(orgId: string, data: {
  apiKeyId?: string;
  idempotencyKey: string;
}) {
  return getDb().insert(schema.ingestionBatches).values({
    organizationId: orgId,
    ...data,
  }).returning();
}

export function updateIngestionBatch(batchId: string, data: Partial<{ status: string; snapshotCount: number; errorCount: number; completedAt: Date }>) {
  return getDb().update(schema.ingestionBatches).set({ ...data, ...(data.completedAt ? { completedAt: data.completedAt } : {}) }).where(eq(schema.ingestionBatches.id, batchId)).returning();
}

export function getIngestionBatchByIdempotency(orgId: string, idempotencyKey: string) {
  return getDb().query.ingestionBatches.findFirst({
    where: and(eq(schema.ingestionBatches.organizationId, orgId), eq(schema.ingestionBatches.idempotencyKey, idempotencyKey)),
  });
}

// ===== Audit Logs =====

export function createAuditLog(data: {
  organizationId?: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValues?: string;
  newValues?: string;
  ipAddress?: string;
}) {
  return getDb().insert(schema.auditLogs).values(data).returning();
}

// ===== Entitlements =====

export function getEntitlements(orgId: string) {
  return getDb().query.usageEntitlements.findFirst({ where: eq(schema.usageEntitlements.organizationId, orgId) });
}

export function createEntitlements(orgId: string, data: {
  plan?: string;
  metersLimit?: number;
  reconciliationFrequency?: string;
  maxMonthlyVolume?: string;
  emailAlerts?: boolean;
  slackAlerts?: boolean;
  preInvoiceMonitoring?: boolean;
  advancedRules?: boolean;
}) {
  return getDb().insert(schema.usageEntitlements).values({
    organizationId: orgId,
    plan: data.plan ?? "free",
    metersLimit: data.metersLimit ?? 1,
    reconciliationFrequency: data.reconciliationFrequency ?? "daily",
    maxMonthlyVolume: data.maxMonthlyVolume ?? null,
    emailAlerts: data.emailAlerts ?? false,
    slackAlerts: data.slackAlerts ?? false,
    preInvoiceMonitoring: data.preInvoiceMonitoring ?? false,
    advancedRules: data.advancedRules ?? false,
  }).returning();
}

// ===== Dashboard stats =====

export async function getDashboardStats(orgId: string, environment: "test" | "live") {
  const [totalMeters, totalResults, matchedCount, underRecordedCount, overRecordedCount, provisionalCount] = await Promise.all([
    getDb().select({ count: count() }).from(schema.stripeMeters).where(and(eq(schema.stripeMeters.organizationId, orgId), eq(schema.stripeMeters.environment, environment))),
    getDb().select({ count: count() }).from(schema.reconciliationResults).where(and(eq(schema.reconciliationResults.organizationId, orgId), eq(schema.reconciliationResults.environment, environment))),
    getDb().select({ count: count() }).from(schema.reconciliationResults).where(and(eq(schema.reconciliationResults.organizationId, orgId), eq(schema.reconciliationResults.environment, environment), eq(schema.reconciliationResults.reconciliationStatus, "matched"))),
    getDb().select({ count: count() }).from(schema.reconciliationResults).where(and(eq(schema.reconciliationResults.organizationId, orgId), eq(schema.reconciliationResults.environment, environment), eq(schema.reconciliationResults.reconciliationStatus, "under_recorded"))),
    getDb().select({ count: count() }).from(schema.reconciliationResults).where(and(eq(schema.reconciliationResults.organizationId, orgId), eq(schema.reconciliationResults.environment, environment), eq(schema.reconciliationResults.reconciliationStatus, "over_recorded"))),
    getDb().select({ count: count() }).from(schema.reconciliationResults).where(and(eq(schema.reconciliationResults.organizationId, orgId), eq(schema.reconciliationResults.environment, environment), eq(schema.reconciliationResults.reconciliationStatus, "provisional"))),
  ]);

  return {
    totalMeters: totalMeters[0].count,
    totalResults: totalResults[0].count,
    matchedCount: matchedCount[0].count,
    discrepantCount: underRecordedCount[0].count + overRecordedCount[0].count,
    provisionalCount: provisionalCount[0].count,
  };
}