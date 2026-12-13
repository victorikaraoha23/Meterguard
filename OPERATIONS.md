# Operations

## Deployment Checklist

- [ ] Database migrated (`npx drizzle-kit migrate`)
- [ ] Encryption key configured (`ENCRYPTION_MASTER_KEY`)
- [ ] Auth secret configured (`NEXTAUTH_SECRET`)
- [ ] Stripe platform keys configured
- [ ] Stripe webhook endpoint configured
- [ ] Email provider configured (Resend)
- [ ] No secrets in git history

## Monitoring

- Application logs: Check Next.js/Vercel function logs
- Database: Neon console for query performance
- Webhooks: Verify Stripe webhook delivery in Stripe Dashboard
- Reconciliation jobs: Check `/api/reconciliation` for job status

## Incident Response

### Stripe Connection Failure

1. Check if the Stripe restricted API key is valid
2. Verify the key has read-only permissions for billing meters
3. Reconnect Stripe via the dashboard

### Reconciliation Job Failure

1. Check job status in `/api/reconciliation`
2. Review error message in `reconciliation_jobs.error_message`
3. Retry via the dashboard or API

### Failed Alert Delivery

1. Check alert delivery status in the dashboard
2. Verify Slack webhook URL is valid
3. Verify Resend API key is valid for email alerts

## Backup

- Database: Neon automated backups
- Application code: Git repository
- Encryption key: Store securely outside the database