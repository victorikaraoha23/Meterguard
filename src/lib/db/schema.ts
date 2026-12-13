import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  decimal,
  boolean,
  integer,
  uuid,
  pgEnum,
  unique,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const environmentEnum = pgEnum("environment", ["test", "live"]);
export const jobStatusEnum = pgEnum("job_status", ["scheduled", "running", "completed", "failed", "retrying"]);
export const batchStatusEnum = pgEnum("batch_status", ["pending", "completed", "failed", "partial"]);
export const alertChannelEnum = pgEnum("alert_channel", ["email", "slack"]);
export const alertDeliveryStatusEnum = pgEnum("alert_delivery_status", ["pending", "delivered", "failed"]);

// 1. users
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email").notNull().unique(),
    passwordHash: varchar("password_hash").notNull(),
    name: varchar("name"),
    emailVerified: boolean("email_verified").notNull().default(false),
    emailVerificationToken: varchar("email_verification_token"),
    emailVerificationExpires: timestamp("email_verification_expires"),
    passwordResetToken: varchar("password_reset_token"),
    passwordResetExpires: timestamp("password_reset_expires"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    emailIdx: index("users_email_idx").on(t.email),
  })
);

// 2. organizations
export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name").notNull(),
    slug: varchar("slug").notNull().unique(),
    plan: varchar("plan").notNull().default("free"),
    stripeCustomerId: varchar("stripe_customer_id"), // MeterGuard platform customer
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    slugIdx: index("orgs_slug_idx").on(t.slug),
  })
);

// 3. organization_members
export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role").notNull().default("member"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgMemberUnique: unique("org_member_unique").on(t.organizationId, t.userId),
    orgIdx: index("org_members_org_idx").on(t.organizationId),
    userIdx: index("org_members_user_idx").on(t.userId),
  })
);

// 4. invitations
export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    email: varchar("email").notNull(),
    role: varchar("role").notNull().default("member"),
    token: varchar("token").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("invitations_org_idx").on(t.organizationId),
    tokenIdx: index("invitations_token_idx").on(t.token),
  })
);

// 5. stripe_connections (customer's Stripe account for reconciliation)
export const stripeConnections = pgTable(
  "stripe_connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    encryptedStripeKey: text("encrypted_stripe_key").notNull(),
    environment: environmentEnum("environment").notNull(),
    stripeAccountId: varchar("stripe_account_id"), // Stripe account identifier
    lastConnectedAt: timestamp("last_connected_at"),
    lastSyncAt: timestamp("last_sync_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("stripe_connections_org_idx").on(t.organizationId),
    envIdx: index("stripe_connections_env_idx").on(t.environment),
  })
);

// 6. stripe_meters (discovered Billing Meters)
export const stripeMeters = pgTable(
  "stripe_meters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeMeterId: varchar("stripe_meter_id").notNull(),
    displayName: varchar("display_name").notNull(),
    eventName: varchar("event_name").notNull(),
    status: varchar("status").notNull(),
    aggregationFormula: varchar("aggregation_formula").notNull(),
    customerMapping: text("customer_mapping"), // JSON config
    valueSettings: text("value_settings"), // JSON config
    eventTimeWindow: text("event_time_window"), // JSON config
    createdAtStripe: timestamp("created_at_stripe"),
    updatedAtStripe: timestamp("updated_at_stripe"),
    environment: environmentEnum("environment").notNull(),
    lastSyncedAt: timestamp("last_synced_at"),
    isSupported: boolean("is_supported").notNull().default(true),
    unsupportedReason: varchar("unsupported_reason"),
  },
  (t) => ({
    orgIdx: index("stripe_meters_org_idx").on(t.organizationId),
    meterIdIdx: index("stripe_meters_meter_id_idx").on(t.stripeMeterId),
    envIdx: index("stripe_meters_env_idx").on(t.environment),
    orgMeterUnique: unique("org_meter_unique").on(t.organizationId, t.stripeMeterId, t.environment),
  })
);

// 7. stripe_customers (discovered Stripe customers, minimal PII)
export const stripeCustomers = pgTable(
  "stripe_customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeCustomerId: varchar("stripe_customer_id").notNull(),
    environment: environmentEnum("environment").notNull(),
    createdAtStripe: timestamp("created_at_stripe"),
  },
  (t) => ({
    orgIdx: index("stripe_customers_org_idx").on(t.organizationId),
    customerIdIdx: index("stripe_customers_customer_id_idx").on(t.stripeCustomerId),
    orgCustomerUnique: unique("org_customer_unique").on(t.organizationId, t.stripeCustomerId, t.environment),
  })
);

// 8. stripe_subscriptions (customer's Stripe subscriptions for price discovery)
export const stripeSubscriptions = pgTable(
  "stripe_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeSubscriptionId: varchar("stripe_subscription_id").notNull(),
    stripeCustomerId: varchar("stripe_customer_id").notNull(),
    status: varchar("status").notNull(),
    environment: environmentEnum("environment").notNull(),
  },
  (t) => ({
    orgIdx: index("stripe_subscriptions_org_idx").on(t.organizationId),
    subIdIdx: index("stripe_subscriptions_sub_id_idx").on(t.stripeSubscriptionId),
  })
);

// 9. stripe_prices (customer's Stripe prices for financial impact)
export const stripePrices = pgTable(
  "stripe_prices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripePriceId: varchar("stripe_price_id").notNull(),
    stripeProductId: varchar("stripe_product_id"),
    currency: varchar("currency").notNull().default("usd"),
    unitAmount: decimal("unit_amount", { precision: 20, scale: 2 }),
    billingInterval: varchar("billing_interval"), // month, year, etc.
    meterId: varchar("meter_id"), // associated Stripe meter id
    environment: environmentEnum("environment").notNull(),
  },
  (t) => ({
    orgIdx: index("stripe_prices_org_idx").on(t.organizationId),
    priceIdIdx: index("stripe_prices_price_id_idx").on(t.stripePriceId),
  })
);

// 10. customer_mappings (internal -> Stripe customer mapping)
export const customerMappings = pgTable(
  "customer_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeCustomerId: varchar("stripe_customer_id").notNull(),
    internalCustomerId: varchar("internal_customer_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("customer_mappings_org_idx").on(t.organizationId),
    orgMappingUnique: unique("org_mapping_unique").on(t.organizationId, t.stripeCustomerId),
  })
);

// 11. ingestion_api_keys
export const ingestionApiKeys = pgTable(
  "ingestion_api_keys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: varchar("name").notNull(),
    keyPrefix: varchar("key_prefix").notNull(),
    keyHash: varchar("key_hash").notNull(),
    lastUsedAt: timestamp("last_used_at"),
    revokedAt: timestamp("revoked_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("ingestion_keys_org_idx").on(t.organizationId),
    prefixIdx: index("ingestion_keys_prefix_idx").on(t.keyPrefix),
  })
);

// 12. ingestion_batches
export const ingestionBatches = pgTable(
  "ingestion_batches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    apiKeyId: varchar("api_key_id").references(() => ingestionApiKeys.id),
    idempotencyKey: varchar("idempotency_key").notNull(),
    status: varchar("status").notNull().default("pending"),
    snapshotCount: integer("snapshot_count").notNull().default(0),
    errorCount: integer("error_count").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (t) => ({
    orgIdx: index("ingestion_batches_org_idx").on(t.organizationId),
    idempotencyUnique: unique("ingestion_idempotency_unique").on(t.organizationId, t.idempotencyKey),
  })
);

// 13. usage_snapshots
export const usageSnapshots = pgTable(
  "usage_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeCustomerId: varchar("stripe_customer_id").notNull(),
    meterEventName: varchar("meter_event_name").notNull(),
    bucketStart: timestamp("bucket_start").notNull(),
    bucketEnd: timestamp("bucket_end").notNull(),
    quantity: decimal("quantity", { precision: 30, scale: 10 }).notNull(),
    source: varchar("source").notNull(),
    environment: environmentEnum("environment").notNull(),
    ingestionBatchId: varchar("ingestion_batch_id").references(() => ingestionBatches.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("usage_snapshots_org_idx").on(t.organizationId),
    customerIdx: index("usage_snapshots_customer_idx").on(t.stripeCustomerId),
    eventIdx: index("usage_snapshots_event_idx").on(t.meterEventName),
    bucketIdx: index("usage_snapshots_bucket_idx").on(t.bucketStart, t.bucketEnd),
    envIdx: index("usage_snapshots_env_idx").on(t.environment),
  })
);

// 14. reconciliation_jobs
export const reconciliationJobs = pgTable(
  "reconciliation_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    status: varchar("status").notNull().default("scheduled"),
    scheduledAt: timestamp("scheduled_at").notNull(),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
    errorMessage: text("error_message"),
    retryCount: integer("retry_count").notNull().default(0),
    environment: environmentEnum("environment").notNull(),
  },
  (t) => ({
    orgIdx: index("reconciliation_jobs_org_idx").on(t.organizationId),
    statusIdx: index("reconciliation_jobs_status_idx").on(t.status),
    scheduledIdx: index("reconciliation_jobs_scheduled_idx").on(t.scheduledAt),
    envIdx: index("reconciliation_jobs_env_idx").on(t.environment),
  })
);

// 15. reconciliation_runs
export const reconciliationRuns = pgTable(
  "reconciliation_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    jobId: varchar("job_id").references(() => reconciliationJobs.id),
    status: varchar("status").notNull().default("scheduled"),
    bucketsCompared: integer("buckets_compared").notNull().default(0),
    bucketsMatched: integer("buckets_matched").notNull().default(0),
    bucketsDiscrepant: integer("buckets_discrepant").notNull().default(0),
    bucketsProvisional: integer("buckets_provisional").notNull().default(0),
    startedAt: timestamp("started_at"),
    completedAt: timestamp("completed_at"),
  },
  (t) => ({
    orgIdx: index("reconciliation_runs_org_idx").on(t.organizationId),
    jobIdx: index("reconciliation_runs_job_idx").on(t.jobId),
  })
);

// 16. reconciliation_results
export const reconciliationResults = pgTable(
  "reconciliation_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    runId: varchar("run_id")
      .notNull()
      .references(() => reconciliationRuns.id, { onDelete: "cascade" }),
    stripeCustomerId: varchar("stripe_customer_id").notNull(),
    stripeMeterId: varchar("stripe_meter_id").notNull(),
    meterEventName: varchar("meter_event_name").notNull(),
    bucketStart: timestamp("bucket_start").notNull(),
    bucketEnd: timestamp("bucket_end").notNull(),
    internalQuantity: decimal("internal_quantity", { precision: 30, scale: 10 }).notNull(),
    stripeQuantity: decimal("stripe_quantity", { precision: 30, scale: 10 }).notNull(),
    deltaQuantity: decimal("delta_quantity", { precision: 30, scale: 10 }).notNull(),
    absoluteDelta: decimal("absolute_delta", { precision: 30, scale: 10 }).notNull(),
    variancePercentage: decimal("variance_percentage", { precision: 10, scale: 4 }),
    estimatedFinancialImpact: decimal("estimated_financial_impact", { precision: 20, scale: 2 }),
    currency: varchar("currency").default("usd"),
    reconciliationStatus: varchar("reconciliation_status").notNull(),
    confidence: decimal("confidence", { precision: 5, scale: 2 }),
    stripeRetrievedAt: timestamp("stripe_retrieved_at"),
    reconciledAt: timestamp("reconciled_at").notNull().defaultNow(),
    environment: environmentEnum("environment").notNull(),
  },
  (t) => ({
    orgIdx: index("reconciliation_results_org_idx").on(t.organizationId),
    runIdx: index("reconciliation_results_run_idx").on(t.runId),
    customerIdx: index("reconciliation_results_customer_idx").on(t.stripeCustomerId),
    meterIdx: index("reconciliation_results_meter_idx").on(t.stripeMeterId),
    bucketIdx: index("reconciliation_results_bucket_idx").on(t.bucketStart, t.bucketEnd),
    statusIdx: index("reconciliation_results_status_idx").on(t.reconciliationStatus),
    envIdx: index("reconciliation_results_env_idx").on(t.environment),
  })
);

// 17. reconciliation_revisions
export const reconciliationRevisions = pgTable(
  "reconciliation_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resultId: varchar("result_id")
      .notNull()
      .references(() => reconciliationResults.id, { onDelete: "cascade" }),
    previousStatus: varchar("previous_status").notNull(),
    newStatus: varchar("new_status").notNull(),
    changedAt: timestamp("changed_at").notNull().defaultNow(),
    reason: text("reason"),
  },
  (t) => ({
    resultIdx: index("reconciliation_revisions_result_idx").on(t.resultId),
  })
);

// 18. alert_rules
export const alertRules = pgTable(
  "alert_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: varchar("name").notNull(),
    type: varchar("type").notNull(), // percentage_variance, absolute_variance, financial_exposure, missing_usage, unknown_meter, reconciliation_failure, stripe_connection_failure
    threshold: decimal("threshold", { precision: 20, scale: 4 }).notNull(),
    channel: varchar("channel").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    cooldownMinutes: integer("cooldown_minutes").notNull().default(60),
    lastTriggeredAt: timestamp("last_triggered_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("alert_rules_org_idx").on(t.organizationId),
  })
);

// 19. alert_deliveries
export const alertDeliveries = pgTable(
  "alert_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    alertRuleId: varchar("alert_rule_id").references(() => alertRules.id),
    channel: varchar("channel").notNull(),
    status: varchar("status").notNull(),
    deliveredAt: timestamp("delivered_at"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("alert_deliveries_org_idx").on(t.organizationId),
    ruleIdx: index("alert_deliveries_rule_idx").on(t.alertRuleId),
  })
);

// 20. notification_integrations
export const notificationIntegrations = pgTable(
  "notification_integrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    type: varchar("type").notNull(), // slack
    webhookUrl: varchar("webhook_url"),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("notification_integrations_org_idx").on(t.organizationId),
  })
);

// 21. audit_logs
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id").references(() => organizations.id),
    userId: varchar("user_id").references(() => users.id),
    action: varchar("action").notNull(),
    entityType: varchar("entity_type").notNull(),
    entityId: varchar("entity_id"),
    oldValues: text("old_values"), // JSON
    newValues: text("new_values"), // JSON
    createdAt: timestamp("created_at").notNull().defaultNow(),
    ipAddress: varchar("ip_address"),
  },
  (t) => ({
    orgIdx: index("audit_logs_org_idx").on(t.organizationId),
    userIdx: index("audit_logs_user_idx").on(t.userId),
    actionIdx: index("audit_logs_action_idx").on(t.action),
    createdIdx: index("audit_logs_created_idx").on(t.createdAt),
  })
);

// 22. billing_accounts (MeterGuard platform billing)
export const billingAccounts = pgTable(
  "billing_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    stripeCustomerId: varchar("stripe_customer_id").notNull(), // MeterGuard platform customer
    status: varchar("status").notNull().default("active"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("billing_accounts_org_idx").on(t.organizationId),
    customerIdx: index("billing_accounts_customer_idx").on(t.stripeCustomerId),
  })
);

// 23. billing_subscriptions (MeterGuard platform subscriptions)
export const billingSubscriptions = pgTable(
  "billing_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    billingAccountId: varchar("billing_account_id")
      .notNull()
      .references(() => billingAccounts.id, { onDelete: "cascade" }),
    stripeSubscriptionId: varchar("stripe_subscription_id").notNull(),
    stripePriceId: varchar("stripe_price_id").notNull(),
    status: varchar("status").notNull(),
    currentPeriodStart: timestamp("current_period_start"),
    currentPeriodEnd: timestamp("current_period_end"),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("billing_subscriptions_org_idx").on(t.organizationId),
    subIdx: index("billing_subscriptions_sub_idx").on(t.stripeSubscriptionId),
  })
);

// 24. usage_entitlements
export const usageEntitlements = pgTable(
  "usage_entitlements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: varchar("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    plan: varchar("plan").notNull().default("free"),
    metersLimit: integer("meters_limit").notNull().default(1),
    reconciliationFrequency: varchar("reconciliation_frequency").notNull().default("daily"),
    maxMonthlyVolume: decimal("max_monthly_volume", { precision: 20, scale: 2 }),
    emailAlerts: boolean("email_alerts").notNull().default(false),
    slackAlerts: boolean("slack_alerts").notNull().default(false),
    preInvoiceMonitoring: boolean("pre_invoice_monitoring").notNull().default(false),
    advancedRules: boolean("advanced_rules").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    orgIdx: index("usage_entitlements_org_idx").on(t.organizationId),
    orgUnique: unique("org_entitlement_unique").on(t.organizationId),
  })
);

// 25. webhook_events
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: varchar("provider").notNull(), // stripe_platform, stripe_customer
    eventId: varchar("event_id").notNull().unique(),
    eventType: varchar("event_type").notNull(),
    processed: boolean("processed").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    eventIdIdx: index("webhook_events_event_id_idx").on(t.eventId),
    processedIdx: index("webhook_events_processed_idx").on(t.processed),
  })
);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  members: many(organizationMembers),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMembers),
  stripeConnections: many(stripeConnections),
  stripeMeters: many(stripeMeters),
  stripeCustomers: many(stripeCustomers),
  usageSnapshots: many(usageSnapshots),
  reconciliationJobs: many(reconciliationJobs),
  alertRules: many(alertRules),
  auditLogs: many(auditLogs),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  organization: one(organizations, { fields: [organizationMembers.organizationId], references: [organizations.id] }),
  user: one(users, { fields: [organizationMembers.userId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;
export type StripeConnection = typeof stripeConnections.$inferSelect;
export type StripeMeter = typeof stripeMeters.$inferSelect;
export type UsageSnapshot = typeof usageSnapshots.$inferSelect;
export type ReconciliationResult = typeof reconciliationResults.$inferSelect;
export type AlertRule = typeof alertRules.$inferSelect;
export type BillingSubscription = typeof billingSubscriptions.$inferSelect;