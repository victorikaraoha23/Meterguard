import { createSessionToken, verifySessionToken, getSessionFromCookie, createSessionCookie, clearSessionCookie, type SessionPayload } from "./session";

export { createSessionToken, verifySessionToken, getSessionFromCookie, createSessionCookie, clearSessionCookie };
export type { SessionPayload };

export function requireAuth(session: SessionPayload | null): SessionPayload {
  if (!session) {
    const error: any = new Error("Unauthorized");
    error.status = 401;
    throw error;
  }
  return session;
}
