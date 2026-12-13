# Testing

## Test Strategy

MeterGuard uses a layered testing approach:

1. **Unit tests** — Pure functions (variance, aggregation, classification)
2. **Integration tests** — Database, API routes, tenant isolation
3. **End-to-end tests** — Playwright browser tests

## Running Tests

```bash
# Unit tests
ENCRYPTION_MASTER_KEY=<key> npx vitest run

# TypeScript check
npx tsc --noEmit
```

## Unit Tests

Location: `tests/unit/`

- `reconciliation.test.ts` — Variance calculation, aggregation formulas, status classification
- `encryption.test.ts` — Encryption utilities
- `tenant-isolation.test.ts` — RBAC and tenant access logic

## Stripe Test Scenarios

The reconciliation engine must handle these scenarios:

| Scenario | Internal | Stripe | Expected |
|----------|----------|--------|----------|
| Perfect parity | 1000 | 1000 | MATCHED |
| Under-recording | 1000 | 950 | UNDER_RECORDED |
| Over-recording | 950 | 1000 | OVER_RECORDED |
| Missing Stripe usage | 1000 | 0 (after grace) | Investigation required |
| Missing internal data | 0 | 1000 | MISSING_INTERNAL_DATA |
| Duplicate ingestion | Same batch twice | N/A | No duplicate quantity |
| Unknown meter event | N/A | Unrecognized | Validation error |
| Late-arriving data | Earlier bucket | N/A | Historical revision |
| Stripe rate limit | N/A | N/A | Backoff + retry |
| Invalid Stripe key | N/A | N/A | Connection error |
| Multi-tenant security | Org A data | Org B query | Access denied |
| Provisional data | Recent window | N/A | PROVISIONAL |

## Writing Tests

- Unit tests go in `tests/unit/*.test.ts`
- Use `vitest` framework
- Happy DOM environment for component tests
- Mock external services (Stripe, Resend, Slack)
- Never assert on fake data presented as real