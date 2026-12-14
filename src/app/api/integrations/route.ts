import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId") || "demo-org";
    const integrations = (await db.select().from(require("@/lib/db/schema").notificationIntegrations).where(require("drizzle-orm").eq(require("@/lib/db/schema").notificationIntegrations.organizationId, orgId))) as any[];
    return NextResponse.json({ integrations });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "integrations_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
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
    const [integration] = await db.insert(require("@/lib/db/schema").notificationIntegrations).values({
      id: generateId(),
      organizationId: body.organizationId,
      type: body.type,
      webhookUrl: body.webhookUrl,
      enabled: true,
    }).returning();

    return NextResponse.json({ integration }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "integration_create_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 18);
}
