import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only protect admin pages + admin APIs
  if (
    !pathname.startsWith("/admin/") &&
    pathname !== "/admin" &&
    !pathname.startsWith("/api/admin/")
  ) {
    return NextResponse.next();
  }

  // Allow login + auth APIs
  if (
    pathname === "/admin/login" ||
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout"
  ) {
    return NextResponse.next();
  }

  const sessionId = req.cookies.get("admin-auth")?.value;

  // Trust cookie presence for navigation
  if (!sessionId) {
    return redirectToLogin(req);
  }

  return NextResponse.next();
}

function redirectToLogin(req: NextRequest) {
  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
