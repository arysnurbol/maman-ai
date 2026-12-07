"use client";

import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  Clock,
  History,
  LayoutGrid,
  MapPin,
  MessageSquare,
  Package,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { Content } from "@/lib/content";
import { T } from "./timeline";
import { WashingMachine } from "./WashingMachine";

export function DashboardDemo({ c, t }: { c: Content["demo"]; t: number }) {
  const hasOrder = t >= T.order;
  const pressing = t >= T.accept && t < T.accepted;
  const accepted = t >= T.accepted;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/5 backdrop-blur">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.03] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded-md bg-white/5 px-10 py-1 text-[11px] text-white/40">{c.dashUrl}</span>
      </div>

      <div className="flex">
        {/* sidebar */}
        <div className="flex w-14 shrink-0 flex-col items-center gap-4 border-r border-white/5 py-4">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          {[LayoutGrid, CalendarDays, MessageSquare, BarChart3].map((Icon, i) => (
            <Icon key={i} className={`h-[18px] w-[18px] ${i === 0 ? "text-white" : "text-white/30"}`} />
          ))}
        </div>

        <div className="min-w-0 flex-1 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-white/40">{c.dashTitle}</div>
              <div className="font-display text-[15px] font-semibold text-white">{c.dashGreeting}</div>
            </div>
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white/5">
              <Bell className="h-4 w-4 text-white/70" />
              {hasOrder && !accepted && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sun" />}
            </span>
          </div>

          <div className="mb-3 grid grid-cols-3 gap-2">
            {c.kpis.map((k) => (
              <div key={k.label} className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
                <div className="truncate text-[10px] text-white/40">{k.label}</div>
                <div className="text-[15px] font-semibold tabular-nums text-white">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[1fr_1.25fr] gap-3">
            {/* map */}
            <div className="flex flex-col gap-3">
              <div className="relative h-[168px] overflow-hidden rounded-xl border border-white/5 bg-[#0c1426]">
                <svg viewBox="0 0 200 160" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M-10 120 Q60 90 100 100 T210 70" stroke="#1f3a63" strokeWidth="14" fill="none" />
                  <path d="M-10 120 Q60 90 100 100 T210 70" stroke="#27497a" strokeWidth="1" fill="none" strokeDasharray="4 4" />
                  {[20, 60, 100, 140, 180].map((x) => (
                    <line key={x} x1={x} y1="0" x2={x - 20} y2="160" stroke="#16243f" strokeWidth="1.5" />
                  ))}
                  {[30, 70, 110, 150].map((y) => (
                    <line key={y} x1="0" y1={y} x2="200" y2={y - 12} stroke="#16243f" strokeWidth="1.5" />
                  ))}
                </svg>
                <div className="absolute left-3 top-2 text-[10px] font-medium text-white/50">{c.dashMapTitle}</div>
                <Pin className="left-[22%] top-[58%]" tone="bg-white/40" />
                <Pin className="left-[70%] top-[30%]" tone="bg-white/40" />
                {/* the master */}
                <span className="absolute left-[40%] top-[62%] grid h-6 w-6 place-items-center rounded-full bg-sky-400 text-[10px] font-bold text-ink-900 ring-4 ring-sky-400/25">Е</span>
                {hasOrder && (
                  <span className="absolute left-[60%] top-[44%]">
                    <span className="absolute -inset-3 animate-pulse-ring rounded-full bg-sun/50" />
                    <span className="relative grid h-6 w-6 place-items-center rounded-full bg-sun shadow-lg shadow-sun/40">
                      <MapPin className="h-3.5 w-3.5 text-ink-900" />
                    </span>
                  </span>
                )}
                {hasOrder && (
                  <svg viewBox="0 0 200 160" className="absolute inset-0 h-full w-full" aria-hidden="true">
                    <path d="M86 104 Q110 80 126 76" stroke="#fcc934" strokeWidth="2" fill="none" strokeDasharray="4 4" className="animate-dash" />
                  </svg>
                )}
              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.03] p-2.5">
                <div className="mb-1.5 text-[10px] font-medium text-white/40">{c.dashQueueTitle}</div>
                <div className="space-y-1.5">
                  {c.dashQueue.map((q, i) => (
                    <QueueRow key={q.time} time={q.time} title={q.title} status={q.status} done={i < c.dashQueue.length - 1} />
                  ))}
                  <div className={`transition-all duration-500 ${accepted ? "max-h-8 opacity-100" : "max-h-0 opacity-0"}`}>
                    <QueueRow time="15:10" title={c.dashOrderTitle} status={c.dashAccepted} done={false} highlight />
                  </div>
                </div>
              </div>
            </div>

            {/* incoming order */}
            <div className="relative min-h-[330px]">
              {!hasOrder && (
                <div className="absolute inset-0 grid place-items-center rounded-xl border border-dashed border-white/10">
                  <div className="flex flex-col items-center gap-3 text-white/30">
                    <span className="relative grid h-12 w-12 place-items-center">
                      <span className="absolute inset-0 animate-pulse-ring rounded-full bg-sky-400/30" />
                      <Bell className="relative h-5 w-5" />
                    </span>
                  </div>
                </div>
              )}
              <div
                className={`rounded-xl border bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-3 transition-all duration-700 ${
                  hasOrder ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-8 opacity-0"
                } ${accepted ? "border-emerald-400/40" : "border-sun/40 shadow-[0_0_40px_-12px_rgba(252,201,52,0.45)]"}`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${accepted ? "bg-emerald-400/15 text-emerald-300" : "bg-sun/15 text-sun"}`}>
                    {accepted ? c.dashAccepted : c.dashNew}
                  </span>
                  <span className="text-[10px] text-white/40">15:10</span>
                </div>
                <div className="flex gap-2.5">
                  <WashingMachine className="h-12 w-16 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-semibold text-white">{c.dashOrderTitle}</div>
                    <div className="text-[10.5px] text-white/50">{c.dashOrderMeta}</div>
                  </div>
                </div>

                <div className="mt-2.5 rounded-lg border border-indigo-400/20 bg-indigo-500/[0.08] p-2.5">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-indigo-200">
                    <Sparkles className="h-3.5 w-3.5" /> {c.dashBriefTitle}
                  </div>
                  <div className="mb-2 flex items-center gap-1.5 rounded-md bg-sky-400/10 px-2 py-1 text-[10.5px] text-sky-200">
                    <History className="h-3 w-3" /> {c.dashHistory}
                  </div>
                  <BriefLine icon={Wrench} title={c.dashToolsTitle} items={c.dashTools} />
                  <BriefLine icon={Package} title={c.dashPartsTitle} items={c.dashParts} />
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-white/60">
                    <Clock className="h-3 w-3" /> {c.dashTime}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                  <span
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[12px] font-bold transition-all duration-200 ${
                      accepted
                        ? "bg-emerald-500 text-white"
                        : pressing
                          ? "scale-95 bg-sun-600 text-ink-900 ring-4 ring-sun/30"
                          : "bg-sun text-ink-900"
                    }`}
                  >
                    {accepted && <Check className="h-3.5 w-3.5" />}
                    {c.dashAccept}
                  </span>
                  <span className="rounded-lg bg-white/5 px-3 py-2 text-[12px] text-white/50">{c.dashSkip}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pin({ className, tone }: { className: string; tone: string }) {
  return <span className={`absolute h-2.5 w-2.5 rounded-full ${tone} ${className}`} />;
}

function QueueRow({ time, title, status, done, highlight = false }: { time: string; title: string; status: string; done: boolean; highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-2 rounded-md px-1.5 py-1 text-[10.5px] ${highlight ? "bg-emerald-400/10" : ""}`}>
      <span className="w-9 tabular-nums text-white/40">{time}</span>
      <span className="min-w-0 flex-1 truncate text-white/80">{title}</span>
      <span className={done ? "text-emerald-300/80" : highlight ? "text-emerald-300" : "text-sun/80"}>{status}</span>
    </div>
  );
}

function BriefLine({ icon: Icon, title, items }: { icon: typeof Wrench; title: string; items: string[] }) {
  return (
    <div className="mb-1.5">
      <div className="mb-1 flex items-center gap-1 text-[10px] text-white/40">
        <Icon className="h-3 w-3" /> {title}
      </div>
      <div className="flex flex-wrap gap-1">
        {items.map((item) => (
          <span key={item} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] text-white/80">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
