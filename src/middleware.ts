import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const adminPaths = ["/admin"];
  const isAdminPath = adminPaths.some((p) => pathname.startsWith(p));

  if (isAdminPath) {
    if (!session?.user) {
      return NextResponse.redirect(new URL("/login?callbackUrl=/admin", req.url));
    }
    if (!["ADMIN", "SUPER_ADMIN", "EDITOR"].includes(session.user.role)) {
      return NextResponse.redirect(new URL("/?error=unauthorized", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
