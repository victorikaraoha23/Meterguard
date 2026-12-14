export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ingestionApiKeys } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";
import { hashToken, generateToken } from "@/lib/encryption";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");

    if (!orgId)    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId is required" } }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member)    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Not a member" } }, { status: 403 });

    const keys = await getDb().query.ingestionApiKeys.findMany({
      where: eq(ingestionApiKeys.organizationId, orgId),
      orderBy: desc(ingestionApiKeys.createdAt),
    });

    // Never return the full key hash; return prefix and metadata only
    const safeKeys = keys.map((k) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.keyPrefix,
      lastUsedAt: k.lastUsedAt,
      revokedAt: k.revokedAt,
      createdAt: k.createdAt,
    }));

    return NextResponse.json({ keys: safeKeys });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list API keys" } }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, name } = body;

    if (!organizationId || !name) {
      return NextResponse.json({ error: { code: "INVALID_INPUT", message: "organizationId and name are required" } }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    // Generate a new ingestion key: mg_{environment}_{random}
    const rawKey = `mg_${generateToken(24)}`;
    const keyHash = hashToken(rawKey);
    const keyPrefix = `mg_${rawKey.substring(3, 11)}`;

    const [key] = await getDb().insert(ingestionApiKeys).values({
      organizationId,
      name,
      keyPrefix,
      keyHash,
    }).returning();

    // Return the full key ONLY once at creation time
    return NextResponse.json({
      key: rawKey,
      keyId: key.id,
      keyPrefix,
      name,
      createdAt: key.createdAt,
      warning: "Store this key securely. It will not be shown again.",
    }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to create API key" } }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const keyId = searchParams.get("keyId");
    const organizationId = searchParams.get("organizationId");

    if (!keyId || !organizationId) {
      return NextResponse.json({ error: "keyId and organizationId are required" }, { status: 400 });
    }

    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const member = await getMember(organizationId, session.userId);
    if (!member || (member.role !== "owner" && member.role !== "admin")) {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Insufficient permissions" } }, { status: 403 });
    }

    // Verify ownership before revoking
    const existing = await getDb().query.ingestionApiKeys.findFirst({
      where: and(
        eq(ingestionApiKeys.id, keyId),
        eq(ingestionApiKeys.organizationId, organizationId)
      ),
    });

    if (!existing) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "API key not found" } }, { status: 404 });
    }

    await getDb().update(ingestionApiKeys)
      .set({ revokedAt: new Date() })
      .where(eq(ingestionApiKeys.id, keyId));

    return NextResponse.json({ ok: true, revokedAt: new Date() });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to revoke API key" } }, { status: 500 });
  }
}