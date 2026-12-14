import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  organizations,
  members,
  stripeConnections,
  usageSnapshots,
  reconciliationJobs,
  reconciliationResults,
  alertRules,
  ingestionApiKeys,
  billingSubscriptions,
  usageEntitlements,
  auditLogs,
  notificationIntegrations,
} from "@/lib/db/schema";

export async function getOrganization(orgId: string) {
  const db = getDb();
  if (!db) return null;
  const result = await db.select().from(organizations).where(eq(organizations.id, orgId)).limit(1);
  return result[0] || null;
}

export async function listMembers(orgId: string) {
  const db = getDb();
  if (!db) return [];
  return await db.select().from(members).where(eq(members.organizationId, orgId));
}

export async function listStripeConnections(orgId: string) {
  const db = getDb();
  if (!db) return [];
  return await db.select().from(stripeConnections).where(eq(stripeConnections.organizationId, orgId));
}

export async function createUsageSnapshot(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(usageSnapshots).values(data).returning();
  return result[0];
}

export async function createReconciliationJob(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(reconciliationJobs).values(data).returning();
  return result[0];
}

export async function listReconciliationResults(orgId: string) {
  const db = getDb();
  if (!db) return [];
  return await db.select().from(reconciliationResults).where(eq(reconciliationResults.organizationId, orgId));
}

export async function createAlertRule(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(alertRules).values(data).returning();
  return result[0];
}

export async function listAlertRules(orgId: string) {
  const db = getDb();
  if (!db) return [];
  return await db.select().from(alertRules).where(eq(alertRules.organizationId, orgId));
}

export async function createIngestionApiKey(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(ingestionApiKeys).values(data).returning();
  return result[0];
}

export async function createBillingSubscription(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(billingSubscriptions).values(data).returning();
  return result[0];
}

export async function upsertUsageEntitlement(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const existing = await db.select().from(usageEntitlements).where(eq(usageEntitlements.organizationId, data.organizationId)).limit(1);
  if (existing[0]) {
    const result = await db.update(usageEntitlements).set(data).where(eq(usageEntitlements.id, existing[0].id)).returning();
    return result[0];
  }
  const result = await db.insert(usageEntitlements).values(data).returning();
  return result[0];
}

export async function createAuditLog(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(auditLogs).values(data).returning();
  return result[0];
}

export async function listNotificationIntegrations(orgId: string) {
  const db = getDb();
  if (!db) return [];
  return await db.select().from(notificationIntegrations).where(eq(notificationIntegrations.organizationId, orgId));
}

export async function createNotificationIntegration(data: any) {
  const db = getDb();
  if (!db) throw new Error("Database not configured");
  const result = await db.insert(notificationIntegrations).values(data).returning();
  return result[0];
}
