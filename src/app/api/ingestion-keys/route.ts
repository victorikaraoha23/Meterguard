import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const keySchema = z.object({
  organizationId: z.string(),
  name: z.string().min(1),
});

export async function GET(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId") || "demo-org";
    const keys = (await db.select().from(require("@/lib/db/schema").ingestionApiKeys).where(require("drizzle-orm").eq(require("@/lib/db/schema").ingestionApiKeys.organizationId, orgId))) as any[];
    return NextResponse.json({ keys });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "keys_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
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
    const data = keySchema.parse(body);

    const [key] = await db.insert(require("@/lib/db/schema").ingestionApiKeys).values({
      id: generateId(),
      ...data,
      keyHash: generateHash(),
    }).returning();

    return NextResponse.json({ key: { ...key, keyHash: "***" } }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "key_create_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 18);
}

function generateHash(): string {
  return Math.random().toString(36).substring(2);
}
