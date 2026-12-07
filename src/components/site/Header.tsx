"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";
import { type Locale, locales } from "@/lib/i18n";
import { Logo } from "./primitives";

/** The proxy reads this cookie, so the next visit to "/" opens the chosen language. */
function rememberLang(target: Locale) {
  document.cookie = `lang=${target}; path=/; max-age=31536000; samesite=lax`;
}

export function Header({ lang, nav }: { lang: Locale; nav: Content["nav"] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
  }, [open]);

  const links = [
    { href: `/${lang}#how`, label: nav.how },
    { href: `/${lang}#ai`, label: nav.ai },
    { href: `/${lang}#masters`, label: nav.masters },
    { href: `/${lang}#faq`, label: nav.faq },
  ];

  const switchHref = (target: Locale) => pathname.replace(/^\/(kk|ru)(?=\/|$)/, `/${target}`) || `/${target}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "border-b border-white/10 bg-ink-950/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Logo href={`/${lang}`} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-4 py-2 text-[16px] font-medium text-white/70 transition hover:bg-white/5 hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-white/5 p-1 ring-1 ring-white/10" role="group" aria-label="Language">
            {locales.map((l) => (
              <Link
                key={l}
                href={switchHref(l)}
                onClick={() => rememberLang(l)}
                aria-current={l === lang ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-bold uppercase transition ${
                  l === lang ? "bg-white text-ink-900" : "text-white/60 hover:text-white"
                }`}
              >
                {l === "kk" ? "Қаз" : "Рус"}
              </Link>
            ))}
          </div>
          <Link
            href={`/${lang}/try`}
            className="hidden min-h-11 items-center rounded-full bg-sun px-5 text-[15px] font-bold text-ink-900 transition hover:bg-[#ffd75a] md:inline-flex"
          >
            {nav.cta}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-full text-white ring-1 ring-white/15 lg:hidden"
            aria-expanded={open}
            aria-label={open ? nav.close : nav.menu}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="h-[calc(100dvh-72px)] border-t border-white/10 bg-ink-950 px-5 pb-10 pt-6 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-4 text-xl font-semibold text-white hover:bg-white/5">
                {l.label}
              </Link>
            ))}
          </div>
          <Link
            href={`/${lang}/try`}
            onClick={() => setOpen(false)}
            className="mt-6 flex min-h-14 items-center justify-center rounded-2xl bg-sun text-lg font-bold text-ink-900"
          >
            {nav.cta}
          </Link>
        </nav>
      )}
    </header>
  );
}
