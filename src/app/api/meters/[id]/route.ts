export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const idParamSchema = z.object({ id: z.string() });

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { id } = idParamSchema.parse(params);
    const [meter] = (await db.select().from(require("@/lib/db/schema").meters).where(require("drizzle-orm").eq(require("@/lib/db/schema").meters.id, id))) as any[];
    if (!meter) {
      return NextResponse.json({ error: { code: "meter_not_found", message: "Meter not found" } }, { status: 404 });
    }
    return NextResponse.json({ meter });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "meter_fetch_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { id } = idParamSchema.parse(params);
    const body = await req.json();
    const [meter] = await db.update(require("@/lib/db/schema").meters).set(body).where(require("drizzle-orm").eq(require("@/lib/db/schema").meters.id, id)).returning();
    if (!meter) {
      return NextResponse.json({ error: { code: "meter_not_found", message: "Meter not found" } }, { status: 404 });
    }
    return NextResponse.json({ meter });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "meter_update_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const { id } = idParamSchema.parse(params);
    const deleted = await db.delete(require("@/lib/db/schema").meters).where(require("drizzle-orm").eq(require("@/lib/db/schema").meters.id, id));
    return NextResponse.json({ deleted: (deleted.rowCount ?? 0) > 0 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "meter_delete_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 500 }
    );
  }
}
