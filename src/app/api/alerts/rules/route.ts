import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const ruleSchema = z.object({
  organizationId: z.string(),
  name: z.string().min(1),
  type: z.string().min(1),
  threshold: z.string().min(1),
  channel: z.enum(["email", "slack"]),
  enabled: z.boolean().default(true),
  cooldownMinutes: z.number().default(60),
});

export async function GET(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId") || "demo-org";
    const rules = (await db.select().from(require("@/lib/db/schema").alertRules).where(require("drizzle-orm").eq(require("@/lib/db/schema").alertRules.organizationId, orgId))) as any[];
    return NextResponse.json({ rules });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "rules_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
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
    const data = ruleSchema.parse(body);

    const [rule] = await db.insert(require("@/lib/db/schema").alertRules).values({
      id: generateId(),
      ...data,
    }).returning();

    return NextResponse.json({ rule }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "rule_create_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 18);
}
