import { pgTable, text, timestamp, varchar, decimal, boolean, integer, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const meterTypeEnum = pgEnum("meter_type", ["electricity", "water", "gas", "internet"]);
export const channelEnum = pgEnum("channel", ["email", "slack"]);
export const reconciliationStatusEnum = pgEnum("reconciliation_status", [
  "matched",
  "under_recorded",
  "over_recorded",
  "missing_internal_data",
  "missing_stripe_data",
  "provisional",
  "pending",
  "api_error",
  "unsupported_configuration",
  "investigation_required",
]);

export const organizations = pgTable("organizations", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const members = pgTable("members", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  userId: varchar("user_id", { length: 255 }).notNull(),
  userEmail: varchar("user_email", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("member"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const stripeConnections = pgTable("stripe_connections", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  stripeAccountId: varchar("stripe_account_id", { length: 255 }),
  encryptedAccessToken: text("encrypted_access_token"),
  encryptedRefreshToken: text("encrypted_refresh_token"),
  environment: varchar("environment", { length: 20 }).notNull().default("test"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usageSnapshots = pgTable("usage_snapshots", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }).notNull(),
  meterEventName: varchar("meter_event_name", { length: 255 }).notNull(),
  bucketStart: timestamp("bucket_start", { withTimezone: true }).notNull(),
  bucketEnd: timestamp("bucket_end", { withTimezone: true }).notNull(),
  quantity: decimal("quantity", { precision: 20, scale: 6 }).notNull(),
  source: varchar("source", { length: 255 }).notNull(),
  environment: varchar("environment", { length: 20 }).notNull().default("test"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reconciliationJobs = pgTable("reconciliation_jobs", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  stripeMeterId: varchar("stripe_meter_id", { length: 255 }).notNull(),
  environment: varchar("environment", { length: 20 }).notNull().default("test"),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reconciliationRuns = pgTable("reconciliation_runs", {
  id: varchar("id", { length: 255 }).primaryKey(),
  jobId: varchar("job_id", { length: 255 }).notNull().references(() => reconciliationJobs.id),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reconciliationResults = pgTable("reconciliation_results", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }).notNull(),
  stripeMeterId: varchar("stripe_meter_id", { length: 255 }).notNull(),
  meterEventName: varchar("meter_event_name", { length: 255 }).notNull(),
  bucketStart: timestamp("bucket_start", { withTimezone: true }).notNull(),
  bucketEnd: timestamp("bucket_end", { withTimezone: true }).notNull(),
  internalQuantity: decimal("internal_quantity", { precision: 20, scale: 6 }).notNull(),
  stripeQuantity: decimal("stripe_quantity", { precision: 20, scale: 6 }).notNull(),
  deltaQuantity: decimal("delta_quantity", { precision: 20, scale: 6 }).notNull(),
  variancePercentage: decimal("variance_percentage", { precision: 10, scale: 4 }),
  reconciliationStatus: reconciliationStatusEnum("reconciliation_status").notNull(),
  financialImpact: decimal("financial_impact", { precision: 20, scale: 2 }),
  reconciledAt: timestamp("reconciled_at", { withTimezone: true }).defaultNow().notNull(),
});

export const alertRules = pgTable("alert_rules", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 255 }).notNull(),
  threshold: varchar("threshold", { length: 255 }).notNull(),
  channel: channelEnum("channel").notNull().default("email"),
  enabled: boolean("enabled").notNull().default(true),
  cooldownMinutes: integer("cooldown_minutes").notNull().default(60),
  lastTriggeredAt: timestamp("last_triggered_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const alertNotifications = pgTable("alert_notifications", {
  id: varchar("id", { length: 255 }).primaryKey(),
  alertRuleId: varchar("alert_rule_id", { length: 255 }).notNull().references(() => alertRules.id),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  status: varchar("status", { length: 50 }).notNull(),
  message: text("message").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const ingestionApiKeys = pgTable("ingestion_api_keys", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  keyHash: varchar("key_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const billingSubscriptions = pgTable("billing_subscriptions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }).notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  planId: varchar("plan_id", { length: 255 }).notNull(),
  currentPeriodStart: timestamp("current_period_start", { withTimezone: true }),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usageEntitlements = pgTable("usage_entitlements", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  plan: varchar("plan", { length: 50 }).notNull().default("free"),
  maxMeters: integer("max_meters").notNull().default(1),
  reconciliationFrequency: varchar("reconciliation_frequency", { length: 50 }).notNull().default("daily"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entity_type", { length: 255 }).notNull(),
  entityId: varchar("entity_id", { length: 255 }),
  oldValues: text("old_values"),
  newValues: text("new_values"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notificationIntegrations = pgTable("notification_integrations", {
  id: varchar("id", { length: 255 }).primaryKey(),
  organizationId: varchar("organization_id", { length: 255 }).notNull().references(() => organizations.id),
  type: varchar("type", { length: 50 }).notNull(),
  webhookUrl: varchar("webhook_url", { length: 500 }),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const organizationRelations = relations(organizations, ({ many }) => ({
  members: many(members),
  stripeConnections: many(stripeConnections),
  usageSnapshots: many(usageSnapshots),
  reconciliationJobs: many(reconciliationJobs),
  alertRules: many(alertRules),
  billingSubscriptions: many(billingSubscriptions),
  usageEntitlements: many(usageEntitlements),
  auditLogs: many(auditLogs),
  notificationIntegrations: many(notificationIntegrations),
}));
