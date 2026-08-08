import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  const isAdminRoute = pathname.startsWith("/portal/admin");
  const isStudentRoute = pathname.startsWith("/portal/student");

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
  matcher: ["/portal/:path*"],
};