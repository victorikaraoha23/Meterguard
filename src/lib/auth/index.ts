import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateToken, hashToken } from "@/lib/encryption";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.NEXTAUTH_SECRET as string;
if (!JWT_SECRET) {
  throw new Error("NEXTAUTH_SECRET is not set");
}

export const AUTH_COOKIE = "mg_session";
const SESSION_TTL_DAYS = 30;

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  organizationId: string | null;
  role: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(payload: { userId: string; email: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: `${SESSION_TTL_DAYS}d` });
}

export function verifySessionToken(token: string): { userId: string; email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
    return decoded;
  } catch {
    return null;
  }
}

export async function getUserByEmail(email: string) {
  return getDb().query.users.findFirst({ where: eq(users.email, email) });
}

export async function createUser(data: {
  email: string;
  passwordHash: string;
  name?: string;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
}) {
  return getDb().insert(users).values({
    email: data.email,
    passwordHash: data.passwordHash,
    name: data.name ?? null,
    emailVerificationToken: data.emailVerificationToken ?? null,
    emailVerificationExpires: data.emailVerificationExpires ?? null,
  });
}

export async function setEmailVerified(userId: string) {
  return getDb()
    .update(users)
    .set({ emailVerified: true, emailVerificationToken: null, emailVerificationExpires: null })
    .where(eq(users.id, userId));
}

export function setSessionCookie(response: Response, token: string) {
  response.headers.set(
    "Set-Cookie",
    `${AUTH_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_DAYS * 24 * 60 * 60}`
  );
}

export function clearSessionCookie(response: Response) {
  response.headers.set(
    "Set-Cookie",
    `${AUTH_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`
  );
}

export function getSessionTokenFromRequest(req: Request): string | null {
  const cookie = req.headers.get("cookie");
  if (!cookie) return null;
  const match = cookie.match(new RegExp(`(?:^|; )${AUTH_COOKIE}=([^;]+)`));
  return match ? match[1] : null;
}