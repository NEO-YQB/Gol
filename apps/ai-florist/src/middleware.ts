import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // محافظت از APIهای ادمین (به‌جز login و logout)
  if (path.startsWith("/api/admin")) {
    if (path === "/api/admin/login" || path === "/api/admin/logout") {
      return NextResponse.next();
    }

    const session = request.cookies.get("admin_session");
    if (!session || session.value !== "active") {
      return NextResponse.json(
        { error: "دسترسی غیرمجاز. لطفاً وارد پنل مدیریت شوید." },
        { status: 401 }
      );
    }
  }

  // محافظت از صفحات پنل مدیریت
  if (path.startsWith("/admin")) {
    if (path === "/admin/login") {
      return NextResponse.next();
    }

    const session = request.cookies.get("admin_session");
    if (!session || session.value !== "active") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
