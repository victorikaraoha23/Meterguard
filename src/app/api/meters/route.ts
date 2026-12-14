export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const meterSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["electricity", "water", "gas", "internet"]),
  stripeMeterId: z.string().optional(),
  stripeCustomerId: z.string().optional(),
  eventName: z.string().optional(),
  aggregationFormula: z.enum(["SUM", "COUNT", "LAST"]).optional(),
  isSupported: z.boolean().default(true),
  status: z.string().default("active"),
});

export async function GET(_req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const meters = (await db.select().from(require("@/lib/db/schema").meters)) as any[];
    return NextResponse.json({ meters });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "meters_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const body = await req.json();
    const data = meterSchema.parse(body);
    const [meter] = await db.insert(require("@/lib/db/schema").meters).values(data).returning();
    return NextResponse.json({ meter }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "meter_create_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
