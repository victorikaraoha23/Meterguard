# MeterGuard Architecture

## Overview
MeterGuard is a B2B SaaS usage-billing reconciliation platform. It compares a customer's
internal usage data against Stripe Billing Meters to detect discrepancies that could cause
lost revenue or customer overbilling.

## Core Principles
- **Read-only reconciliation**: MeterGuard never modifies Stripe resources.
- **Tenant isolation**: Organization data is strictly isolated at the database and API layers.
- **Encrypted credentials**: Stripe restricted keys are encrypted at rest (AES-256-GCM).
- **No floating-point money**: All monetary/quantity math uses decimal-safe types.
- **Provisional vs confirmed**: Eventually-consistent Stripe data is marked provisional during grace periods.

## System Boundaries
- MeterGuard does NOT process customer payments.
- MeterGuard does NOT modify Stripe subscriptions, prices, meters, or customers.
- MeterGuard stores normalized fields only, not raw Stripe API responses.
- Two separate Stripe integrations: customer reconciliation (read-only) + platform billing.

## Deployment
- Frontend + API: Next.js 14 App Router
- Database: PostgreSQL (Neon preferred)
- ORM: Drizzle
- Background jobs: Vercel Cron + serverless handoff (or dedicated worker)
- Email: Resend
- Notifications: Slack webhooks