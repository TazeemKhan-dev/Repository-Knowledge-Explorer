import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import redis from "@/lib/redis";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only protect admin pages + admin APIs
  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  // Allow login page + login API
  if (
    pathname === "/admin/login" ||
    pathname === "/api/admin/login"
  ) {
    return NextResponse.next();
  }

  const sessionId = req.cookies.get("admin-auth")?.value;

  if (!sessionId) {
    return redirectToLogin(req);
  }

  // 🔐 Validate session against Redis
  const exists = await redis.exists(`admin:session:${sessionId}`);

  if (!exists) {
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
