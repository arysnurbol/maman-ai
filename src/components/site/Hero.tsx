import { ArrowRight, Camera, Check } from "lucide-react";
import { HeroStage } from "@/components/demo/HeroStage";
import type { Content } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { CtaLink } from "./primitives";

export function Hero({ lang, c }: { lang: Locale; c: Content }) {
  const h = c.hero;
  return (
    <section className="relative isolate overflow-hidden bg-ink-950 pb-16 pt-32 md:pt-40">
      {/* aurora backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-[620px] w-[620px] animate-aurora rounded-full bg-sky-500/25 blur-[120px]" />
        <div className="absolute -right-40 top-20 h-[560px] w-[560px] animate-aurora rounded-full bg-indigo-500/25 blur-[120px] [animation-delay:-6s]" />
        <div className="absolute bottom-0 left-1/3 h-[380px] w-[520px] animate-aurora rounded-full bg-amber-400/10 blur-[120px] [animation-delay:-12s]" />
        <div className="bg-grid absolute inset-0" />
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1.5 text-[15px] font-medium text-white/80 ring-1 ring-white/10 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {h.badge}
          </div>

          <h1 className="font-display text-[clamp(26px,7.4vw,40px)] font-semibold leading-[1.1] tracking-tight text-white text-balance sm:text-[56px] lg:text-[66px]">
            {h.titleA} {h.titleB}
            <br />
            <span className="text-ai">{h.titleHighlight}</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-white/65 text-pretty md:text-xl">{h.subtitle}</p>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <CtaLink href={`/${lang}/try`}>
              <Camera className="h-5 w-5" />
              {h.ctaPrimary}
              <ArrowRight className="h-5 w-5" />
            </CtaLink>
            <CtaLink href={`/${lang}#masters`} variant="ghost">
              {h.ctaSecondary}
            </CtaLink>
          </div>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15px] text-white/55">
            {h.trust.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 md:mt-20">
          <HeroStage c={c.demo} caption={h.stageCaption} />
        </div>
      </div>
    </section>
  );
}
