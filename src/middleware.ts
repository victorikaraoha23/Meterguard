export const runtime = 'nodejs';
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, getSessionTokenFromRequest } from "@/lib/auth";

const PUBLIC_PATHS = ["/", "/api/auth", "/api/usage-snapshots"];
const AUTH_PATHS = ["/auth/login", "/auth/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Auth pages redirect to dashboard if logged in
  if (AUTH_PATHS.some((p) => pathname.startsWith(p))) {
    const token = getSessionTokenFromRequest(request);
    if (token && verifySessionToken(token)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // API routes: require session for non-ingestion endpoints
  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/usage-snapshots")) {
    const token = getSessionTokenFromRequest(request);
    if (!token || !verifySessionToken(token)) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.next();
  }

  // Dashboard and app routes: require session
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding") || pathname.startsWith("/billing")) {
    const token = getSessionTokenFromRequest(request);
    if (!token || !verifySessionToken(token)) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)"],
};