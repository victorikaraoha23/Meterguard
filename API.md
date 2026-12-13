# API Reference

## Authentication

### POST /api/auth/register
Register a new user and organization.
Body: `{ email, password, name, organizationName }`

### POST /api/auth/login
Authenticate and receive a session cookie.
Body: `{ email, password }`

### GET /api/auth/me
Get current session user.

### DELETE /api/auth/logout
Clear session cookie.

### POST /api/auth/verify-email
Verify email address with token.
Body: `{ token }`

### POST /api/auth/forgot-password
Request password reset. Body: `{ email }`

### PUT /api/auth/reset-password
Reset password with token. Body: `{ token, password }`

## Organizations

### GET /api/organizations
List organizations for the current user.

### POST /api/organizations
Create a new organization. Body: `{ name }`

## Stripe Connections

### GET /api/stripe/connections?organizationId=&environment=
Get Stripe connection status for an organization/environment.

### POST /api/stripe/connections
Connect a Stripe restricted API key.
Body: `{ organizationId, encryptedKey, environment }`

### DELETE /api/stripe/connections?organizationId=&environment=
Disconnect Stripe.

## Meters

### GET /api/meters?organizationId=&environment=
List discovered Stripe Billing Meters.

### POST /api/meters
Sync meters from Stripe.
Body: `{ organizationId, environment }`

## Usage Ingestion

### POST /api/usage-snapshots
Ingest usage snapshots. Authenticate with `Authorization: Bearer mg_...` header or session cookie.
Body: `{ idempotencyKey, snapshots: [...], environment }`

Snapshot: `{ stripeCustomerId, meterEventName, bucketStart, bucketEnd, quantity, source }`

### GET /api/usage-snapshots?organizationId=
List usage snapshots for an organization.

## Reconciliation

### POST /api/reconciliation
Start a reconciliation job.
Body: `{ organizationId, environment, manual }`

### GET /api/reconciliation?organizationId=
List reconciliation runs.

### GET /api/reconciliation/results?organizationId=
List reconciliation results.

## Dashboard Stats

### GET /api/dashboard/stats?organizationId=&environment=
Get dashboard overview statistics.

## Error Responses

All errors return JSON: `{ error: "message" }` with appropriate HTTP status codes.

## Authentication Headers

- Session: Cookie `mg_session` (HttpOnly, Secure, SameSite=Lax)
- API Key: `Authorization: Bearer mg_live_...` or `mg_test_...`