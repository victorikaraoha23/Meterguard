export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { z } from "zod";
import { generateToken, hash } from "@/lib/encryption";
import { getDb } from "@/lib/db";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  organizationName: z.string().min(1),
});

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: { code: "db_not_configured", message: "Database not configured" } }, { status: 503 });
  }

  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const keyHash = hash(generateToken(32));

    const [org] = (await db.insert(require("@/lib/db/schema").organizations).values({
      id: generateToken(16),
      name: data.organizationName,
      slug: data.organizationName.toLowerCase().replace(/\s+/g, "-"),
    }).returning()) as any[];

    const [member] = (await db.insert(require("@/lib/db/schema").members).values({
      id: generateToken(16),
      organizationId: org.id,
      userId: generateToken(16),
      userEmail: data.email,
      role: "owner",
    }).returning()) as any[];

    await db.insert(require("@/lib/db/schema").ingestionApiKeys).values({
      id: generateToken(16),
      organizationId: org.id,
      keyHash,
      name: "Default",
    });

    return NextResponse.json({ success: true, organizationId: org.id, memberId: member.id }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: { code: "register_failed", message: err instanceof Error ? err.message : String(err) } },
      { status: 400 }
    );
  }
}
