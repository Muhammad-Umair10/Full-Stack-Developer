import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "portfolio_admin_session";

/**
 * Protects all /admin/* routes except /admin/login using an HTTP-only session cookie.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const adminToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const expectedSecret = process.env.ADMIN_SESSION_SECRET;

    if (!expectedSecret || !adminToken || adminToken !== expectedSecret) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
