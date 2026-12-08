import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionToken,
} from "./app/lib/sessionToken";

/**
 * Protects all /admin/* routes except /admin/login using a signed HTTP-only cookie.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const adminToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const session = verifySessionToken(
      adminToken,
      process.env.ADMIN_SESSION_SECRET?.trim()
    );

    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
