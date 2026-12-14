import { sign, verify, SignOptions, VerifyOptions } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || process.env.ENCRYPTION_MASTER_KEY || "dev-secret-change-me";
const JWT_EXPIRES_IN = "7d";

export interface SessionPayload {
  userId: string;
  organizationId: string;
  email: string;
  role: string;
}

export function createSessionToken(payload: SessionPayload): string {
  return sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as SignOptions);
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = verify(token, JWT_SECRET, {} as VerifyOptions) as SessionPayload;
    return decoded;
  } catch {
    return null;
  }
}

export function getSessionFromCookie(cookieHeader: string | null): SessionPayload | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|; )meterguard_session=([^;]+)/);
  if (!match) return null;
  return verifySessionToken(match[1]);
}

export function createSessionCookie(token: string): string {
  return `meterguard_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`;
}

export function clearSessionCookie(): string {
  return `meterguard_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
