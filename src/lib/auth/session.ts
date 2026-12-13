import { getSessionTokenFromRequest, verifySessionToken } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function getSessionUser(req: Request) {
  const token = getSessionTokenFromRequest(req);
  if (!token) return null;
  const session = verifySessionToken(token);
  if (!session) return null;
  const user = await getDb().query.users.findFirst({ where: eq(users.id, session.userId) });
  return user ?? null;
}