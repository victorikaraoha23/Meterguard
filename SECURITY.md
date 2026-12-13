# Security

## Core Security Properties

1. **Read-only reconciliation**: MeterGuard never modifies Stripe resources. No write permissions are ever requested.
2. **Encrypted credentials**: Stripe restricted API keys are encrypted at rest using AES-256-GCM with a customer-provided master key.
3. **Tenant isolation**: Organization data is isolated at the database and API layers. A user cannot access another organization's records by changing URLs, query parameters, or request payloads.
4. **No credential logging**: Full API keys, passwords, and encryption keys are never logged.
5. **No credential exposure**: Stripe credentials are never sent to the browser, stored in localStorage, cookies, or frontend state.
6. **Server-side authorization**: All permission checks are enforced server-side. Frontend role checks are UI-only.

## Stripe Credential Protection

- Customer Stripe restricted API keys are encrypted with AES-256-GCM before storage.
- The encryption master key (`ENCRYPTION_MASTER_KEY`) is provided via environment variable and never stored in the database.
- Key rotation is supported: re-encrypt existing credentials with a new master key.
- Decryption happens only in server-side API routes, never in the frontend.

## Authentication

- Email/password authentication with bcrypt (cost factor 12).
- JWT sessions in HttpOnly, Secure, SameSite=Lax cookies.
- Email verification required before full access.
- Password reset via time-limited, single-use tokens.
- Session duration: 30 days.

## API Security

- All API inputs validated with Zod schemas.
- Rate limiting on ingestion endpoints.
- Request size limits enforced.
- Idempotency keys prevent duplicate usage snapshot submission.
- CSRF protection via SameSite cookies.
- Secure HTTP headers (X-Content-Type-Options, X-Frame-Options, etc.).

## Webhook Security

- Stripe webhook signatures verified using `STRIPE_PLATFORM_WEBHOOK_SECRET`.
- Webhook events deduplicated by event ID to prevent replay attacks.

## Data Handling

- Minimal PII stored: only Stripe customer IDs (no emails, names, payment methods).
- Raw Stripe API responses are not stored indefinitely; only normalized fields are persisted.
- Customer payment information is never collected or stored.

## Compliance

MeterGuard does not claim SOC 2, ISO 27001, or any other compliance certification that has not been independently obtained.

## Disconnecting Stripe

- Organization owners can disconnect Stripe at any time via the dashboard or API.
- Disconnection deletes the encrypted Stripe key and associated meter/customer data.
- Ingestion keys can be revoked individually.

## Data Retention

- Reconciliation results are retained indefinitely for audit purposes.
- Audit logs are append-only and never deleted.
- Ingestion batches and snapshots follow the organization's plan-based retention.