import {
  ArrowRight,
  BadgeCheck,
  Bus,
  Camera,
  Car,
  Check,
  ClipboardList,
  Clock,
  HandCoins,
  Lock,
  Package,
  PackageX,
  Radar,
  RotateCcw,
  Route,
  Scale,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { WashingMachine } from "@/components/demo/WashingMachine";
import type { Content } from "@/lib/content";
import { isCategoryKey } from "@/lib/categories";
import type { Locale } from "@/lib/i18n";
import { categoryIcons, CtaLink, SectionHead } from "./primitives";

const delay = (i: number) => ({ "--reveal-delay": `${i * 90}ms` }) as React.CSSProperties;

/* ───────────────────────── Problem ───────────────────────── */

const problemIcons: LucideIcon[] = [Search, HandCoins, PackageX, Clock];

export function Problem({ c }: { c: Content["problem"] }) {
  return (
    <section className="bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.items.map((item, i) => {
            const Icon = problemIcons[i % problemIcons.length];
            return (
              <article key={item.title} data-reveal style={delay(i)} className="rounded-3xl bg-white p-7 ring-1 ring-slate-200/70">
                <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="text-xl font-bold text-ink-900">{item.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── How it works ───────────────────────── */

const howIcons: LucideIcon[] = [Camera, Sparkles, UserCheck];

export function How({ c }: { c: Content["how"] }) {
  return (
    <section id="how" className="scroll-mt-20 bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} center />
        <ol className="relative grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-[52px] hidden h-px bg-gradient-to-r from-sky-200 via-indigo-200 to-amber-200 md:block" aria-hidden="true" />
          {c.steps.map((step, i) => {
            const Icon = howIcons[i % howIcons.length];
            return (
              <li key={step.title} data-reveal style={delay(i)} className="relative flex flex-col items-center text-center">
                <span className="relative mb-7 grid h-[104px] w-[104px] place-items-center rounded-[32px] bg-ink-900 shadow-xl shadow-sky-900/20">
                  <Icon className="h-10 w-10 text-sky-300" />
                  <span className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-sun font-display text-base font-semibold text-ink-900 ring-4 ring-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="font-display text-2xl font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-slate-600">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── AI features (bento) ───────────────────────── */

const featureIcons: Record<string, LucideIcon> = {
  vision: ScanSearch,
  verdict: Scale,
  dispatch: Radar,
  brief: ClipboardList,
  route: Route,
  price: Wallet,
};

function FeatureVisual({ kind }: { kind: string }) {
  switch (kind) {
    case "vision":
      return (
        <div className="relative h-36 overflow-hidden rounded-2xl bg-slate-700">
          <WashingMachine className="absolute inset-0 h-full w-full object-cover opacity-80" />
          <div className="absolute left-[38%] top-[30%] h-[60%] w-[24%] rounded-full border-2 border-sky-300" />
          <span className="absolute left-[30%] top-[6%] rounded bg-sky-300 px-1.5 text-[11px] font-bold text-ink-900">Samsung WW60</span>
          <div className="absolute left-[36%] top-[12%] h-[12%] w-[12%] rounded border-2 border-amber-300" />
          <span className="absolute left-[50%] top-[13%] rounded bg-amber-300 px-1.5 text-[11px] font-bold text-ink-900">5E</span>
          <div className="absolute inset-x-0 top-0 h-6 animate-scan bg-gradient-to-b from-transparent via-sky-300/40 to-transparent" />
        </div>
      );
    case "verdict":
      return (
        <div className="space-y-3 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/5">
          {[
            { w: "14%", tone: "bg-emerald-400", label: "12 000 ₸" },
            { w: "92%", tone: "bg-white/25", label: "180 000 ₸" },
          ].map((bar) => (
            <div key={bar.label} className="flex items-center gap-3">
              <div className="h-3 flex-1 rounded-full bg-white/5">
                <div className={`h-full rounded-full ${bar.tone}`} style={{ width: bar.w }} />
              </div>
              <span className="w-20 text-right text-sm tabular-nums text-white/70">{bar.label}</span>
            </div>
          ))}
        </div>
      );
    case "dispatch":
      return (
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="absolute h-16 w-16 animate-pulse-ring rounded-full border border-sky-300/50" style={{ animationDelay: `${i * 0.7}s` }} />
          ))}
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-sun text-ink-900">
            <Sparkles className="h-5 w-5" />
          </span>
          {[
            "left-[18%] top-[22%] from-sky-400 to-indigo-500",
            "right-[16%] top-[30%] from-amber-300 to-orange-500",
            "left-[30%] bottom-[14%] from-emerald-300 to-teal-500",
          ].map((pos, i) => (
            <span key={i} className={`absolute h-8 w-8 rounded-full bg-gradient-to-br ring-2 ring-ink-850 ${pos}`} />
          ))}
        </div>
      );
    case "brief":
      return (
        <div className="space-y-2 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/5">
          {[
            { Icon: Wrench, w: "w-3/4" },
            { Icon: Package, w: "w-1/2" },
            { Icon: Clock, w: "w-2/3" },
          ].map(({ Icon, w }, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2">
              <Check className="h-4 w-4 text-emerald-400" />
              <Icon className="h-4 w-4 text-white/50" />
              <span className={`h-2 rounded-full bg-white/20 ${w}`} />
            </div>
          ))}
        </div>
      );
    case "route":
      return (
        <div className="space-y-2 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/5">
          {[
            { Icon: Car, a: "15 мин", b: "320 ₸" },
            { Icon: Bus, a: "35 мин", b: "220 ₸" },
            { Icon: Truck, a: "45 мин", b: "1 500 ₸" },
          ].map(({ Icon, a, b }) => (
            <div key={a} className="flex items-center gap-3 text-sm text-white/75">
              <Icon className="h-4 w-4 text-sky-300" />
              <span className="flex-1">{a}</span>
              <span className="tabular-nums">{b}</span>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/5">
          <div className="relative h-3 rounded-full bg-white/5">
            <div className="absolute inset-y-0 left-[22%] right-[38%] rounded-full bg-gradient-to-r from-sky-400 to-indigo-400" />
          </div>
          <div className="mt-2 flex justify-between text-sm tabular-nums text-white/60">
            <span>8 000 ₸</span>
            <span>15 000 ₸</span>
          </div>
        </div>
      );
  }
}

export function Features({ c }: { c: Content["features"] }) {
  const spans = ["lg:col-span-2", "", "", "", "lg:col-span-2", ""];
  return (
    <section id="ai" className="relative scroll-mt-20 overflow-hidden bg-ink-950 py-24 md:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[140px]" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} dark />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {c.items.map((item, i) => {
            const Icon = featureIcons[item.key] ?? Sparkles;
            return (
              <article
                key={item.key + i}
                data-reveal
                style={delay(i % 3)}
                className={`group flex flex-col gap-6 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7 transition hover:border-sky-300/30 ${spans[i] ?? ""}`}
              >
                <FeatureVisual kind={item.key} />
                <div>
                  <div className="mb-3 flex items-center gap-2.5">
                    <Icon className="h-5 w-5 text-sky-300" />
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  </div>
                  <p className="text-[17px] leading-relaxed text-white/60">{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Compare ───────────────────────── */

export function Compare({ c }: { c: Content["compare"] }) {
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} center />
        <div data-reveal className="overflow-hidden rounded-3xl ring-1 ring-slate-200">
          <div className="hidden grid-cols-[1fr_1.3fr_1.3fr] bg-slate-50 text-sm font-bold uppercase tracking-wide text-slate-500 md:grid">
            <div className="px-6 py-4">{c.colTask}</div>
            <div className="px-6 py-4">{c.colOld}</div>
            <div className="bg-ink-900 px-6 py-4 text-sky-300">{c.colNew}</div>
          </div>
          {c.rows.map((row) => (
            <div key={row.label} className="grid border-t border-slate-200 first:border-t-0 md:grid-cols-[1fr_1.3fr_1.3fr] md:first:border-t">
              <div className="px-6 pb-1 pt-5 text-lg font-bold text-ink-900 md:py-5">{row.label}</div>
              <div className="flex items-start gap-3 px-6 py-2 text-[17px] text-slate-500 md:py-5">
                <X className="mt-1 h-4 w-4 shrink-0 text-rose-400" />
                {row.old}
              </div>
              <div className="flex items-start gap-3 bg-ink-900 px-6 py-4 text-[17px] font-medium text-white md:py-5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                {row.new}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Categories ───────────────────────── */

export function Categories({ lang, c }: { lang: Locale; c: Content["categories"] }) {
  return (
    <section className="bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {c.items.map((item, i) => {
            const Icon = isCategoryKey(item.key) ? categoryIcons[item.key] : Sparkles;
            const body = (
              <>
                <div className="flex items-start justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${item.soon ? "bg-slate-100 text-slate-400" : "bg-sky-50 text-sky-600"}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  {item.soon ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">{c.soon}</span>
                  ) : (
                    <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-sky-500" />
                  )}
                </div>
                <h3 className={`mt-5 text-lg font-bold ${item.soon ? "text-slate-500" : "text-ink-900"}`}>{item.title}</h3>
                <p className="mt-1.5 text-[15px] leading-snug text-slate-500">{item.text}</p>
              </>
            );
            return item.soon ? (
              <div key={item.key} data-reveal style={delay(i % 4)} className="rounded-3xl bg-white/60 p-5 ring-1 ring-slate-200/70 md:p-6">
                {body}
              </div>
            ) : (
              <a
                key={item.key}
                href={`/${lang}/try?category=${item.key}`}
                data-reveal
                style={delay(i % 4)}
                className="group rounded-3xl bg-white p-5 ring-1 ring-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200 hover:ring-sky-200 md:p-6"
              >
                {body}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Trust ───────────────────────── */

const trustIcons: LucideIcon[] = [BadgeCheck, HandCoins, RotateCcw, Lock];

export function Trust({ c }: { c: Content["trust"] }) {
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} center />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.items.map((item, i) => {
            const Icon = trustIcons[i % trustIcons.length];
            return (
              <article key={item.title} data-reveal style={delay(i)} className="rounded-3xl bg-gradient-to-b from-emerald-50/70 to-white p-7 ring-1 ring-emerald-100">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="text-xl font-bold text-ink-900">{item.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

export function Faq({ c }: { c: Content["faq"] }) {
  return (
    <section id="faq" className="scroll-mt-20 bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <SectionHead eyebrow={c.eyebrow} title={c.title} center />
        <div className="space-y-3">
          {c.items.map((item, i) => (
            <details key={item.q} data-reveal style={delay(i % 3)} className="group rounded-2xl bg-white ring-1 ring-slate-200 open:ring-sky-200" open={i === 0}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-lg font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-xl leading-none text-slate-500 transition group-open:rotate-45 group-open:bg-sky-100 group-open:text-sky-600">
                  +
                </span>
              </summary>
              <p className="px-6 pb-6 text-[17px] leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Final CTA ───────────────────────── */

export function FinalCta({ lang, c }: { lang: Locale; c: Content["finalCta"] }) {
  return (
    <section className="bg-paper px-5 pb-24 md:px-8">
      <div data-reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[40px] bg-ink-950 px-6 py-20 text-center md:px-16">
        <div className="pointer-events-none absolute -left-20 -top-32 h-96 w-96 rounded-full bg-sky-500/30 blur-[110px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-indigo-500/30 blur-[110px]" aria-hidden="true" />
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <ShieldCheck className="mx-auto mb-6 h-12 w-12 text-sky-300" />
          <h2 className="mx-auto max-w-3xl font-display text-[32px] font-semibold leading-tight tracking-tight text-white text-balance md:text-[48px]">{c.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/60 md:text-xl">{c.subtitle}</p>
          <CtaLink href={`/${lang}/try`} className="mt-10">
            <Camera className="h-5 w-5" />
            {c.cta}
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
