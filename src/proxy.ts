import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "royal_studio_session";

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "media-src 'self' blob:",
      "frame-src 'self' https://maps.google.com https://www.google.com",
      "connect-src 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  );
  return response;
}

function hasValidCookieShape(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  return parts.length === 2 && parts[0].length > 16 && parts[1].length > 16;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Protected host management routes
  const isProtectedRoute =
    pathname === "/" ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/guests" ||
    pathname.startsWith("/guests/");

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const hasToken = hasValidCookieShape(token);

  if (isProtectedRoute && !hasToken) {
    const loginUrl = new URL("/login", request.url);
    const nextPath = pathname + (search || "");
    if (nextPath && nextPath !== "/") {
      loginUrl.searchParams.set("next", nextPath);
    }
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|favicon\\.svg|img/|assets/|gift/|audio/|orn/|tex/|uploads/).*)",
  ],
};
