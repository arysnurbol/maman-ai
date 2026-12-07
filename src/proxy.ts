import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

/** Sends every page request without a language prefix to /kk or /ru. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return;

  const preferred = request.cookies.get("lang")?.value;
  const accept = request.headers.get("accept-language") ?? "";
  const lang =
    preferred && isLocale(preferred)
      ? preferred
      : /^\s*ru\b/i.test(accept) // browser's first choice is Russian
        ? "ru"
        : defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API, admin, Next internals and any file with an extension (icons, images).
  matcher: ["/((?!api|admin|_next|.*\\..*).*)"],
};
