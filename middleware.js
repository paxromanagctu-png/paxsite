import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

// Requests that change data must come from this site's own pages. Browsers always
// send Origin on such requests, so a mismatch means another website is trying it.
// (Paystack's webhook and the scheduled jobs are server-to-server and send none.)
function crossSite(request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    if (crossSite(request) && !pathname.startsWith("/api/payments/webhook")) {
      return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
    }
    return NextResponse.next();
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  const isAdminRoute = pathname.startsWith("/portal/admin");
  const isStudentRoute = pathname.startsWith("/portal/student");

  // Login closed since sign-in (membership ended, or account no longer approved).
  if ((isAdminRoute || isStudentRoute) && token?.closed) {
    const res = NextResponse.redirect(new URL(token.closed === "signin" ? "/login?again=1" : "/login?ended=1", request.url));
    for (const name of ["next-auth.session-token", "__Secure-next-auth.session-token"]) res.cookies.delete(name);
    return res;
  }

  if ((isAdminRoute || isStudentRoute) && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/portal/student", request.url));
  }

  if (isStudentRoute && token?.role === "ADMIN") {
    return NextResponse.redirect(new URL("/portal/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*", "/api/:path*"],
};