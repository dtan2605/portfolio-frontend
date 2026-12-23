import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["vi", "en"] as const;
const DEFAULT_LOCALE = "vi";

const PUBLIC_FILE = /\.(.*)$/;

function pickLocale(request: NextRequest): string {
  const cookie = request.cookies.get("portfolio_locale")?.value;
  if (cookie && (LOCALES as readonly string[]).includes(cookie)) return cookie;

  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/themes" ||
    pathname.startsWith("/themes/") ||
    pathname === "/theme-previews" ||
    pathname.startsWith("/theme-previews/") ||
    pathname === "/traffic" ||
    pathname.startsWith("/traffic/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = pickLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
