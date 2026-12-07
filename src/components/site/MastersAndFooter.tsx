import { ClipboardList, HandCoins, MapPin, Star, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { Content, Settings } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { MasterJoinForm } from "./MasterJoinForm";
import { Logo, SectionHead } from "./primitives";

const benefitIcons: LucideIcon[] = [MapPin, ClipboardList, HandCoins, Star];

export function Masters({ lang, c }: { lang: Locale; c: Content }) {
  const m = c.masters;
  const categories = c.categories.items.map((item) => ({ key: item.key, title: item.title }));
  return (
    <section id="masters" className="relative scroll-mt-20 overflow-hidden bg-ink-950 py-24 md:py-32">
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[520px] w-[520px] rounded-full bg-sky-500/15 blur-[140px]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <SectionHead eyebrow={m.eyebrow} title={m.title} subtitle={m.subtitle} dark />
          <div className="grid gap-4 sm:grid-cols-2">
            {m.benefits.map((b, i) => {
              const Icon = benefitIcons[i % benefitIcons.length];
              return (
                <article key={b.title} data-reveal className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <Icon className="mb-4 h-6 w-6 text-sun" />
                  <h3 className="text-lg font-bold text-white">{b.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-white/55">{b.text}</p>
                </article>
              );
            })}
          </div>
        </div>
        <div data-reveal className="h-fit rounded-[32px] border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.03] p-6 shadow-2xl backdrop-blur md:p-9 lg:sticky lg:top-28">
          <MasterJoinForm
            lang={lang}
            c={m}
            categories={categories}
            errors={{ phone: c.try.errorPhone, name: c.try.errorName, server: c.try.errorServer }}
          />
        </div>
      </div>
    </section>
  );
}

export function Footer({ lang, c, settings }: { lang: Locale; c: Content; settings: Settings }) {
  const f = c.footer;
  const year = 2026;
  return (
    <footer className="border-t border-white/10 bg-ink-950 py-14 text-white/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
        <div>
          <Logo href={`/${lang}`} />
          <p className="mt-4 max-w-xs text-[16px] leading-relaxed">{f.tagline}</p>
        </div>
        <div>
          <div className="mb-4 text-sm font-bold uppercase tracking-wider text-white/40">{f.product}</div>
          <ul className="space-y-2.5 text-[16px]">
            <li><Link className="hover:text-white" href={`/${lang}/try`}>{c.nav.cta}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}#how`}>{c.nav.how}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}#masters`}>{c.nav.masters}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}#faq`}>{c.nav.faq}</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-4 text-sm font-bold uppercase tracking-wider text-white/40">{f.company}</div>
          <ul className="space-y-2.5 text-[16px]">
            <li><a className="hover:text-white" href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}>{settings.contactPhone}</a></li>
            <li><a className="hover:text-white" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a className="hover:text-white" href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a className="hover:text-white" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col justify-between gap-2 border-t border-white/10 px-5 pt-6 text-sm text-white/40 md:flex-row md:px-8">
        <span>© {year} Maman AI. {f.rights}</span>
        <span>{f.location}</span>
      </div>
    </footer>
  );
}
