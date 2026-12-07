"use client";

import { Pause, Play, Sparkles } from "lucide-react";
import type { Content } from "@/lib/content";
import { DashboardDemo } from "./DashboardDemo";
import { PhoneDemo } from "./PhoneDemo";
import { stepOf, T, useTimeline } from "./timeline";

export function HeroStage({ c, caption }: { c: Content["demo"]; caption: string }) {
  const { ref, t, paused, togglePause, jumpTo } = useTimeline();
  const step = stepOf(t);
  const beam = t >= T.sent && t < T.order + 600;

  return (
    <figure ref={ref} className="relative mx-auto w-full max-w-6xl">
      <div className="relative flex items-start justify-center lg:h-[640px] lg:justify-start">
        {/* dashboard sits behind, to the right */}
        <div className="absolute right-0 top-10 hidden w-[760px] lg:block xl:w-[800px]" aria-hidden="true">
          <DashboardDemo c={c} t={t} />
        </div>

        {/* phone in front */}
        <div className="relative z-10 lg:ml-6 lg:mt-2" aria-hidden="true">
          <div className="animate-float">
            <PhoneDemo c={c} t={t} />
          </div>

          {/* small screens: show the master's side as a floating notification */}
          <div
            className={`absolute -right-4 top-24 w-48 rounded-2xl border border-white/10 bg-ink-850/95 p-3 text-white shadow-2xl backdrop-blur transition-all duration-500 sm:-right-28 lg:hidden ${
              t >= T.order ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"
            }`}
          >
            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold text-sun">
              <Sparkles className="h-3 w-3" /> {t >= T.accepted ? c.dashAccepted : c.dashNew}
            </div>
            <div className="text-[12px] font-semibold leading-tight">{c.dashOrderTitle}</div>
            <div className="mt-1 text-[10px] text-sky-200">{c.dashHistory}</div>
          </div>
        </div>

        {/* beam from phone to dashboard */}
        <svg
          className={`pointer-events-none absolute left-[290px] top-[260px] z-20 hidden h-[120px] w-[260px] transition-opacity duration-300 lg:block ${beam ? "opacity-100" : "opacity-0"}`}
          viewBox="0 0 260 120"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="beam" x1="0" x2="1">
              <stop offset="0" stopColor="#3ec5f5" />
              <stop offset="1" stopColor="#fcc934" />
            </linearGradient>
          </defs>
          <path id="beam-path" d="M4 96 C 90 96, 150 20, 256 24" stroke="url(#beam)" strokeWidth="2.5" fill="none" strokeDasharray="6 6" className="animate-dash" />
          {beam && (
            <circle r="6" fill="#fcc934">
              <animateMotion dur="0.9s" repeatCount="1" fill="freeze" path="M4 96 C 90 96, 150 20, 256 24" />
            </circle>
          )}
        </svg>
      </div>

      {/* step chips double as controls */}
      <div className="relative z-20 mt-8 flex flex-wrap items-center justify-center gap-2 lg:mt-2">
        {c.steps.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => jumpTo(i)}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all ${
              i === step
                ? "border-sky-300/50 bg-sky-400/15 text-white"
                : i < step
                  ? "border-white/10 bg-white/5 text-white/70"
                  : "border-white/10 bg-transparent text-white/40"
            }`}
          >
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${i <= step ? "bg-sky-400 text-ink-900" : "bg-white/10"}`}>
              {i + 1}
            </span>
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={togglePause}
          aria-label={paused ? c.play : c.pause}
          title={paused ? c.play : c.pause}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
