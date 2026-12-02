import { NextResponse, type NextRequest } from "next/server";

/**
 * Sends visitors without a session cookie to /login. The API checks the cookie's signature on
 * every call, and the client returns to /login on a 401, so this is only the first gate.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has("cvt_admin");
  const { pathname, search } = request.nextUrl;
  if (pathname === "/login") return signedIn ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  if (!signedIn) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|brand|icon.png|favicon.ico).*)"],
};
