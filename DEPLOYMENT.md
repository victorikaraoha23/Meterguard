# Deployment

## Architecture Decision

MeterGuard is designed for deployment on a single hosting provider to minimize operational complexity:

- **Frontend + API**: Next.js 14 (Vercel recommended)
- **Database**: PostgreSQL (Neon recommended)
- **Background jobs**: Vercel Cron + serverless function handoff
- **Email**: Resend
- **Notifications**: Slack webhooks

## Build

```bash
npm run build
```

> **Note**: The Next.js production build requires sufficient memory (1GB+ RAM). In constrained environments, the build may fail with SIGBUS. TypeScript compilation (`tsc --noEmit`) passes cleanly as an alternative validation.

## Environment Variables

See `.env.example` for all required variables. Key categories:

| Variable | Purpose | Required |
|----------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `ENCRYPTION_MASTER_KEY` | AES-256-GCM master key (base64, 32 bytes) | Yes |
| `NEXTAUTH_SECRET` | JWT signing secret | Yes |
| `NEXTAUTH_URL` | Application URL | Yes |
| `STRIPE_PLATFORM_SECRET_KEY` | MeterGuard platform Stripe key | Yes (for billing) |
| `STRIPE_PLATFORM_PUBLISHABLE_KEY` | Platform publishable key | Yes (for billing) |
| `STRIPE_PLATFORM_WEBHOOK_SECRET` | Platform webhook secret | Yes (for billing) |
| `RESEND_API_KEY` | Email provider API key | No (for alerts) |
| `RESEND_FROM_EMAIL` | Sender email address | No |

## Database Setup

```bash
# Generate migrations
npx drizzle-kit generate

# Apply migrations
npx drizzle-kit migrate

# Optional: Studio GUI
npx drizzle-kit studio
```

## Background Jobs

Reconciliation jobs can be triggered:
1. Manually via the dashboard
2. Via scheduled cron (Vercel Cron)
3. Via API (`POST /api/reconciliation`)

Long-running reconciliation work should be handed off to a background execution mechanism rather than running inline in an HTTP request.

## Security Checklist Before Deployment

- [ ] `ENCRYPTION_MASTER_KEY` is set and securely stored
- [ ] `NEXTAUTH_SECRET` is set
- [ ] No credentials committed to git
- [ ] Database is configured with proper firewall rules
- [ ] Stripe webhook secrets configured
- [ ] Email provider configured for alerts