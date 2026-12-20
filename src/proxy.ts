import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/admin/session-token";

/*
 * Optimistic admin gate: redirects signed-out visitors away from /admin/* and signed-in admins
 * away from the login page. Pages and Server Actions still call `requireAdmin()` themselves.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";
  const session = await verifySessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);

  let response: NextResponse;
  if (!session && !isLoginPage) {
    response = NextResponse.redirect(new URL("/admin/login", request.url));
  } else if (session && isLoginPage) {
    response = NextResponse.redirect(new URL("/admin", request.url));
  } else {
    response = NextResponse.next();
  }
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
