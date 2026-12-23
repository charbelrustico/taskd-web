import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_REDIRECT_AFTER_LOGIN, SESSION_COOKIE } from "@/lib/constants";

const AUTH_PATHS = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const { pathname } = request.nextUrl;
  const isAuthPage = AUTH_PATHS.includes(pathname);

  if (!hasSession && !isAuthPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (hasSession && isAuthPage && !request.nextUrl.searchParams.has("reason")) {
    return NextResponse.redirect(new URL(DEFAULT_REDIRECT_AFTER_LOGIN, request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/delegate/offer/:path*",
    "/delegate/task/:path*",
    "/offers/:path*",
    "/my-offers/:path*",
    "/my-applications/:path*",
    "/candidates/:path*",
    "/tasks/:path*",
    "/history/:path*",
    "/tests/:path*",
    "/profile/:path*",
  ],
};
