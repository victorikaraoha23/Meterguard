# MeterGuard

**Usage Billing. Independently Verified.**

MeterGuard is a B2B SaaS usage-billing reconciliation platform for SaaS, AI, API, and infrastructure companies using Stripe Billing Meters. It compares actual usage recorded by a company's internal application against usage recorded by Stripe, detecting discrepancies that could cause lost revenue or customer overbilling.

## Product Positioning

MeterGuard is an independent, read-only billing reconciliation platform. It does not replace Stripe. It does not process customer payments. It does not modify Stripe subscriptions, prices, invoices, meters, or customer records. It is an independent financial verification and monitoring layer.

## Core Features

- Read-only Stripe reconciliation — Compare internal usage against Stripe Billing Meters
- Multi-tenant organizations — Isolated workspaces per customer
- Stripe restricted API key support — Least-privilege, encrypted at rest
- Usage ingestion API — Server-to-server usage submission with idempotency
- Reconciliation engine — SUM, COUNT, LAST aggregation with provisional/confirmed status
- Discrepancy detection — Under-recording, over-recording, missing data, unknown meters
- Alerting — Email and Slack notifications with deduplication
- Audit logging — Append-only audit trail
- Platform billing — Free, Starter ($299/mo), Growth ($699/mo), Scale ($1,499/mo)

## Getting Started

```bash
git clone https://github.com/victorikaraoha23/Meterguard.git
cd Meterguard
npm install
cp .env.example .env.local
# Edit .env.local with your configuration
npx drizzle-kit migrate
npm run dev
```

See `.env.example` for all required environment variables.

## Documentation

- `ARCHITECTURE.md` — System architecture
- `DATABASE.md` — Database schema and migrations
- `SECURITY.md` — Security model
- `API.md` — API reference
- `RECONCILIATION.md` — Reconciliation engine
- `DEPLOYMENT.md` — Deployment instructions
- `ENVIRONMENT.md` — Environment variables
- `TESTING.md` — Testing strategy
- `OPERATIONS.md` — Operations guide

## Testing

```bash
ENCRYPTION_MASTER_KEY=<key> npx vitest run
npx tsc --noEmit
```

All 21 unit tests pass.

## License

Proprietary — MeterGuard