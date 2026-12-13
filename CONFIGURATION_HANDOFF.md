# MeterGuard — Configuration Handoff

This document identifies every external requirement for MeterGuard, organized by launch priority.

## A. Mandatory to Launch

### 1. GitHub Repository
- **Service**: GitHub
- **Why**: Code storage with push/pull capability (user requirement)
- **Cost**: Free
- **Free tier sufficient**: Yes
- **Setup**: Repository `victorikaraoha23/Meterguard` already exists (empty)
- **Permissions**: Write access
- **Credentials**: GitHub PAT with `repo` scope
- **Where**: `git remote add origin https://github.com/victorikaraoha23/Meterguard.git` + `git push -u origin main`
- **Required for**: Local development, staging, production
- **Verify**: `git push` succeeds; code visible on GitHub

### 2. PostgreSQL Database (Neon preferred)
- **Service**: Neon (neon.tech)
- **Why**: Primary application database with Drizzle ORM
- **Cost**: Free tier available
- **Free tier sufficient**: Yes for launch
- **Setup**: Create project in Neon console, get connection string
- **Permissions**: Read/write on database
- **Credentials**: `DATABASE_URL` (postgresql://user:password@host:5432/db)
- **Where**: `.env.local` → `DATABASE_URL`
- **Required for**: Local development, staging, production
- **Verify**: `npx drizzle-kit migrate` succeeds

### 3. Encryption Master Key
- **Service**: Local generation (openssl)
- **Why**: AES-256-GCM encryption of Stripe credentials at rest
- **Cost**: Free
- **Free tier sufficient**: N/A
- **Setup**: `openssl rand -base64 32`
- **Permissions**: N/A
- **Credentials**: `ENCRYPTION_MASTER_KEY` (base64-encoded 32 bytes)
- **Where**: `.env.local` → `ENCRYPTION_MASTER_KEY`
- **Required for**: Local development, staging, production
- **Verify**: Encryption/decryption round-trip works

### 4. NextAuth Secret
- **Service**: Local generation (openssl)
- **Why**: JWT signing secret for sessions
- **Cost**: Free
- **Setup**: `openssl rand -base64 32`
- **Credentials**: `NEXTAUTH_SECRET`
- **Where**: `.env.local` → `NEXTAUTH_SECRET`
- **Required for**: Local development, staging, production
- **Verify**: Login/logout works

### 5. Application Domain
- **Service**: Vercel (or custom domain)
- **Why**: Application URL for callbacks and redirects
- **Cost**: Free (vercel.app subdomain) or paid (custom domain)
- **Setup**: Deploy to Vercel, note the URL
- **Credentials**: `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`
- **Where**: `.env.local` → `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`
- **Required for**: Staging, production (localhost for dev)
- **Verify**: App loads at the URL

---

## B. Required for Optional Features

### 6. MeterGuard Platform Stripe Account
- **Service**: Stripe (stripe.com)
- **Why**: Collect MeterGuard subscription payments (platform billing)
- **Cost**: Free to create; transaction fees apply
- **Free tier sufficient**: Yes (no monthly fee)
- **Setup**: Create Stripe account, activate test mode
- **Permissions**: Full access to platform account (for MeterGuard's own billing)
- **Credentials**: `STRIPE_PLATFORM_SECRET_KEY`, `STRIPE_PLATFORM_PUBLISHABLE_KEY`, `STRIPE_PLATFORM_WEBHOOK_SECRET`
- **Where**: `.env.local`
- **Required for**: Subscription billing (Starter/Growth/Scale plans)
- **Verify**: Checkout flow works in test mode

### 7. Customer Stripe Test Account
- **Service**: Stripe (stripe.com)
- **Why**: Customer's Stripe account for read-only reconciliation
- **Cost**: Free
- **Setup**: Customer creates Stripe account, generates restricted API key
- **Permissions**: Restricted read-only key (billing meters read)
- **Credentials**: Provided by customer via dashboard (never stored in env)
- **Where**: Dashboard UI (encrypted at rest)
- **Required for**: Core reconciliation functionality
- **Verify**: Meter discovery works with test key

### 8. Stripe Webhook Signing Secret
- **Service**: Stripe
- **Why**: Verify webhook signatures for platform billing events
- **Cost**: Free
- **Setup**: Create webhook endpoint in Stripe Dashboard, get signing secret
- **Credentials**: `STRIPE_PLATFORM_WEBHOOK_SECRET` (whsec_...)
- **Where**: `.env.local`
- **Required for**: Subscription billing webhooks
- **Verify**: Webhook events received and processed

### 9. Email Provider (Resend preferred)
- **Service**: Resend (resend.com)
- **Why**: Email alerts, password reset, verification emails
- **Cost**: Free tier available (100 emails/day)
- **Free tier sufficient**: Yes for launch
- **Setup**: Create Resend account, verify domain
- **Credentials**: `RESEND_API_KEY` (re_...), `RESEND_FROM_EMAIL`
- **Where**: `.env.local`
- **Required for**: Email alerts, password reset
- **Verify**: Test email delivered

### 10. Slack Webhook
- **Service**: Slack (api.slack.com)
- **Why**: Slack alerts for discrepancies
- **Cost**: Free
- **Setup**: Create Slack app, enable Incoming Webhooks
- **Credentials**: `SLACK_DEFAULT_WEBHOOK_URL`
- **Where**: `.env.local`
- **Required for**: Slack alert notifications
- **Verify**: Test message delivered to Slack channel

---

## C. Recommended Later

### 11. Custom Domain
- **Service**: Domain registrar (Namecheap, Google Domains, etc.)
- **Why**: Professional branding
- **Cost**: ~$10-15/year
- **Free tier sufficient**: No
- **Setup**: Purchase domain, configure DNS to point to Vercel
- **Required for**: Production branding
- **Verify**: Custom domain loads the app

### 12. Dedicated Background Job Provider
- **Service**: Vercel Cron, or Inngest, or similar
- **Why**: Reliable scheduled reconciliation
- **Cost**: Free tier available
- **Setup**: Configure cron jobs
- **Required for**: Production scheduled reconciliation
- **Verify**: Reconciliation runs on schedule

---

## D. Paid Services and Expected Costs

| Service | Free Tier | Paid Starting At | Required For |
|---------|-----------|-----------------|--------------|
| GitHub | Yes | $4/user/mo (Team) | Code storage |
| Neon | Yes | $19/mo (Launch) | Database |
| Stripe | N/A | 2.9% + 30¢ per transaction | Platform billing |
| Resend | 100 emails/day | $20/mo | Email alerts |
| Slack | Yes | $7.25/user/mo | Slack alerts |
| Vercel | Yes | $20/user/mo (Pro) | Hosting |
| Custom domain | N/A | ~$12/year | Branding |

---

## Setup Steps Summary

1. **Add GitHub remote and push**:
   ```
   cd /home/ubuntu/Meterguard
   git remote add origin https://github.com/victorikaraoha23/Meterguard.git
   git branch -M main
   git push -u origin main
   ```
   (Requires GitHub PAT with `repo` scope)

2. **Set up Neon database**: Create project, copy `DATABASE_URL`

3. **Generate secrets**:
   ```
   openssl rand -base64 32   # ENCRYPTION_MASTER_KEY
   openssl rand -base64 32   # NEXTAUTH_SECRET
   ```

4. **Configure `.env.local`** with all values from `.env.example`

5. **Run migrations**: `npx drizzle-kit migrate`

6. **Deploy to Vercel**: Connect GitHub repo, add environment variables

7. **Configure Stripe**: Platform account for billing, customer restricted keys for reconciliation

8. **Verify**: Load homepage, test login, test meter discovery with Stripe test key

---

## Credentials Never to Commit

- `ENCRYPTION_MASTER_KEY`
- `NEXTAUTH_SECRET`
- `STRIPE_PLATFORM_SECRET_KEY`
- `STRIPE_PLATFORM_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `SLACK_DEFAULT_WEBHOOK_URL`
- `DATABASE_URL` (contains password)
- GitHub PAT

All are referenced in `.env.example` as placeholders only. `.env*.local` is in `.gitignore`.