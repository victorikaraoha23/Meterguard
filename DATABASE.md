# Database Schema

MeterGuard uses PostgreSQL with Drizzle ORM. The schema is defined in `src/lib/db/schema.ts` and version-controlled migrations live in `drizzle/migrations/`.

## Tables

| Table | Description |
|-------|-------------|
| `users` | User accounts (email, password hash, verification tokens) |
| `organizations` | Multi-tenant organizations (plan, Stripe customer ID) |
| `organization_members` | User-org membership with RBAC roles |
| `invitations` | Organization invitation tokens |
| `stripe_connections` | Encrypted Stripe restricted API keys per org/environment |
| `stripe_meters` | Discovered Stripe Billing Meters |
| `stripe_customers` | Discovered Stripe customers (minimal PII) |
| `stripe_subscriptions` | Customer Stripe subscriptions (price discovery) |
| `stripe_prices` | Customer Stripe prices (financial impact) |
| `customer_mappings` | Internal -> Stripe customer ID mappings |
| `ingestion_api_keys` | Hashed ingestion API keys per organization |
| `ingestion_batches` | Usage ingestion batch tracking with idempotency |
| `usage_snapshots` | Individual usage data points |
| `reconciliation_jobs` | Scheduled reconciliation job tracking |
| `reconciliation_runs` | Individual reconciliation executions |
| `reconciliation_results` | Per-bucket reconciliation comparison results |
| `reconciliation_revisions` | Audit trail of result changes |
| `alert_rules` | User-configured alert thresholds |
| `alert_deliveries` | Alert notification delivery status |
| `notification_integrations` | Slack webhook integrations |
| `audit_logs` | Append-only audit trail |
| `billing_accounts` | MeterGuard platform Stripe customer accounts |
| `billing_subscriptions` | MeterGuard platform subscriptions |
| `usage_entitlements` | Per-organization plan entitlements |
| `webhook_events` | Received webhook event deduplication |

## Tenant Isolation

Every organization-scoped table includes `organization_id` with a foreign key to `organizations.id`. All queries filter by `organization_id` to prevent cross-tenant data access. Composite indexes exist on `(organization_id, environment)` for common access patterns.

## Numeric Precision

All monetary and quantity fields use PostgreSQL `DECIMAL` with appropriate precision:
- `quantity`: DECIMAL(30, 10)
- `unit_amount`: DECIMAL(20, 2)
- `estimated_financial_impact`: DECIMAL(20, 2)
- `variance_percentage`: DECIMAL(10, 4)

No JavaScript floating-point arithmetic is used for monetary calculations.

## Migrations

```bash
# Generate migrations from schema changes
npx drizzle-kit generate

# Apply migrations to the database
npx drizzle-kit migrate

# Studio (database GUI)
npx drizzle-kit studio
```

## Soft Deletion

Soft deletion is NOT used. Records are hard-deleted only when justified (e.g., organization deletion cascades). Audit logs are append-only.