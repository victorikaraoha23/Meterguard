#!/usr/bin/env node
/**
 * Seed script for local development.
 * Creates demo fixtures for a single organization with test-mode Stripe data.
 * 
 * Usage: ENCRYPTION_MASTER_KEY=<key> DATABASE_URL=<url> node scripts/seed.js
 */

import { getDb } from "@/lib/db";
import { organizations, organizationMembers, users, stripeConnections, stripeMeters, usageSnapshots } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function main() {
  const db = getDb();

  const encryptionKey = process.env.ENCRYPTION_MASTER_KEY;
  if (!encryptionKey) {
    console.error("ENCRYPTION_MASTER_KEY is required");
    process.exit(1);
  }

  // Hash a demo encryption key value (in production, encrypt the actual Stripe key)
  const demoEncryptedKey = Buffer.from("demo_encrypted_stripe_key").toString("base64");

  // Create demo user
  const passwordHash = await bcrypt.hash("demo1234", 12);

  const [user] = await db.insert(users).values({
    email: "demo@meterguard.local",
    passwordHash,
    name: "Demo User",
    emailVerified: true,
  }).returning();

  console.log("Created user:", user.id);

  // Create demo organization
  const [org] = await db.insert(organizations).values({
    name: "Demo Organization",
    slug: "demo-org",
    plan: "free",
  }).returning();

  console.log("Created organization:", org.id);

  // Add user as owner
  await db.insert(organizationMembers).values({
    organizationId: org.id,
    userId: user.id,
    role: "owner",
  });

  // Create demo Stripe connection (test mode)
  await db.insert(stripeConnections).values({
    organizationId: org.id,
    encryptedStripeKey: demoEncryptedKey,
    environment: "test",
    stripeAccountId: "acct_demo_test",
    lastConnectedAt: new Date(),
  }).returning();

  console.log("Created Stripe connection (test mode)");

  // Create demo meters
  const demoMeters = [
    {
      stripeMeterId: "meter_demo_electricity",
      displayName: "Main Electricity Meter",
      eventName: "electricity_usage",
      status: "active",
      aggregationFormula: "SUM",
      environment: "test",
      isSupported: true,
    },
    {
      stripeMeterId: "meter_demo_water",
      displayName: "Water Meter - North",
      eventName: "water_usage",
      status: "active",
      aggregationFormula: "SUM",
      environment: "test",
      isSupported: true,
    },
  ];

  for (const meter of demoMeters) {
    await db.insert(stripeMeters).values({
      organizationId: org.id,
      ...meter,
      lastSyncedAt: new Date(),
    });
  }

  console.log("Created demo meters");

  // Create demo usage snapshots
  const now = new Date();
  const bucketStart = new Date(now);
  bucketStart.setHours(0, 0, 0, 0);
  const bucketEnd = new Date(bucketStart);
  bucketEnd.setHours(1, 0, 0, 0);

  await db.insert(usageSnapshots).values({
    organizationId: org.id,
    stripeCustomerId: "cus_demo_001",
    meterEventName: "electricity_usage",
    bucketStart,
    bucketEnd,
    quantity: "1000.0000000000",
    source: "demo-worker",
    environment: "test",
  });

  console.log("Created demo usage snapshot");
  console.log("Seed complete. Login: demo@meterguard.local / demo1234");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});