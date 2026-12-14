export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { reconciliationResults } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getMember } from "@/lib/db/queries";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const session = verifySessionToken(token);
    if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const orgId = searchParams.get("organizationId");

    if (!orgId) return NextResponse.json({ error: "organizationId is required" }, { status: 400 });

    const member = await getMember(orgId, session.userId);
    if (!member) return NextResponse.json({ error: "Not a member" }, { status: 403 });

    const results = await getDb().query.reconciliationResults.findMany({
      where: eq(reconciliationResults.organizationId, orgId),
      orderBy: [desc(reconciliationResults.reconciledAt)],
      limit: 100,
    });

    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Failed to list results" } }, { status: 500 });
  }
}