export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*"],
};

import { getSessionFromCookie } from "@/lib/auth/session";
import { NextResponse } from "next/server";

export function middleware(req: any) {
  const { pathname } = req.nextUrl;
  const publicPaths = ["/", "/auth/login", "/auth/register", "/pricing", "/faq", "/contact", "/docs", "/privacy", "/terms", "/api"];
  if (publicPaths.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const cookie = req.headers.get("cookie");
  const session = getSessionFromCookie(cookie);
  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }
  return NextResponse.next();
}
