# Environment Reference

## `.env.example`

Copy `.env.example` to `.env.local` and fill in values. Never commit real credentials.

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Application URL | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `MeterGuard` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `ENCRYPTION_MASTER_KEY` | AES-256-GCM key (base64, 32 bytes) | `openssl rand -base64 32` |
| `NEXTAUTH_SECRET` | JWT signing secret | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Auth callback URL | `http://localhost:3000` |
| `STRIPE_PLATFORM_SECRET_KEY` | MeterGuard platform Stripe secret | `sk_test_...` |
| `STRIPE_PLATFORM_PUBLISHABLE_KEY` | Platform publishable key | `pk_test_...` |
| `STRIPE_PLATFORM_WEBHOOK_SECRET` | Platform webhook signing secret | `whsec_...` |
| `RESEND_API_KEY` | Resend email API key | `re_...` |
| `RESEND_FROM_EMAIL` | From email address | `MeterGuard <noreply@example.com>` |
| `SLACK_DEFAULT_WEBHOOK_URL` | Default Slack webhook | `https://hooks.slack.com/...` |
| `NEXT_PUBLIC_ENABLE_INVOICE_MONITORING` | Enable pre-invoice monitoring | `false` |

## Generating Secrets

```bash
# Encryption master key (32 bytes, base64)
openssl rand -base64 32

# NextAuth secret
openssl rand -base64 32
```

## Environment Separation

- **Development**: `.env.local`, Stripe test mode, local or Neon dev database
- **Staging**: `.env.production`, Stripe test mode, Neon staging database
- **Production**: `.env.production`, Stripe live mode, Neon production database

Never mix test and live Stripe data.