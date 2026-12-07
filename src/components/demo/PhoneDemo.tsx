"use client";

import { BadgeCheck, Camera, Check, Mic, Send, Sparkles, Wrench } from "lucide-react";
import type { Content } from "@/lib/content";
import { appear, T } from "./timeline";
import { WashingMachine } from "./WashingMachine";

const avatarTones = ["from-sky-400 to-indigo-500", "from-amber-300 to-orange-500", "from-emerald-300 to-teal-500"];

export function PhoneDemo({ c, t }: { c: Content["demo"]; t: number }) {
  const analyzing = t >= T.analyze && t < T.diagnosis;
  const selected = t >= T.select;
  const sent = t >= T.sent;
  // ETA progress fills over the last part of the loop
  const progress = Math.min(1, Math.max(0, (t - T.accepted) / (T.end - T.accepted)));

  return (
    <div className="relative mx-auto h-[600px] w-[296px] rounded-[48px] bg-gradient-to-b from-[#2b3550] to-[#101626] p-[10px] shadow-[0_40px_120px_-20px_rgba(62,197,245,0.35),0_30px_60px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/15">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[39px] bg-[#f4f6fb] text-slate-900">
        {/* status bar + dynamic island */}
        <div className="relative flex h-11 shrink-0 items-center justify-between px-7 text-[12px] font-semibold">
          <span>9:41</span>
          <span className="absolute left-1/2 top-2 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-sm bg-slate-900" style={{ height: h }} />
              ))}
            </span>
            <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-slate-900 p-[1.5px]">
              <span className="block h-full w-3/4 rounded-[1px] bg-slate-900" />
            </span>
          </span>
        </div>

        {/* app header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white/80 px-4 pb-3 pt-1">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0a0f1c]">
            <Sparkles className="h-4 w-4 text-sky-300" />
          </span>
          <div className="leading-tight">
            <div className="text-[15px] font-bold">{c.appName}</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {c.online}
            </div>
          </div>
        </div>

        {/* chat: newest at the bottom, older messages slide out of view at the top */}
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-hidden px-3 pb-3">
          <Bubble className={appear(t, T.photo)} side="right">
            <div className="relative overflow-hidden rounded-2xl">
              <WashingMachine className="block h-[118px] w-[158px]" />
              {analyzing && (
                <>
                  <div className="absolute inset-0 bg-sky-400/10" />
                  <div className="absolute inset-x-0 top-0 h-3 animate-scan bg-gradient-to-b from-transparent via-sky-300/90 to-transparent" />
                  <div className="absolute left-[30%] top-[14%] h-[14%] w-[22%] rounded border-2 border-amber-300" />
                  <div className="absolute left-[38%] top-[36%] h-[46%] w-[26%] rounded-full border-2 border-sky-300" />
                </>
              )}
              <div className="absolute bottom-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white">
                {c.photoLabel}
              </div>
            </div>
          </Bubble>

          <Bubble className={appear(t, T.message)} side="right">
            <p className="max-w-[200px] rounded-2xl rounded-br-md bg-[#0a0f1c] px-3 py-2 text-[12.5px] leading-snug text-white">
              {c.userMessage}
            </p>
          </Bubble>

          {analyzing && (
            <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[12px] text-slate-600 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              {c.analyzing}
              <span className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1 w-1 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
            </div>
          )}

          {/* diagnosis */}
          <div className={`self-start transition-all duration-500 ${appear(t, T.diagnosis)} ${t >= T.diagnosis ? "" : "absolute"}`}>
            <div className="w-[248px] rounded-2xl rounded-bl-md bg-white p-3 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)]">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 whitespace-nowrap text-[12px] font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  {c.diagnosisTitle}
                </span>
                <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700">{c.verdict}</span>
              </div>
              <div className="space-y-1.5">
                {c.causes.map((cause, i) => (
                  <div key={cause.name}>
                    <div className="flex justify-between text-[11px]">
                      <span className="truncate pr-2">{cause.name}</span>
                      <span className="font-semibold tabular-nums">{cause.p}%</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-[width] duration-1000 ease-out ${i === 0 ? "bg-gradient-to-r from-sky-400 to-indigo-500" : "bg-slate-300"}`}
                        style={{ width: t >= T.diagnosis + 200 ? `${cause.p}%` : "0%", transitionDelay: `${i * 150}ms` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-amber-50 px-2 py-1.5 text-[10.5px] leading-snug text-amber-900">
                <Wrench className="mt-0.5 h-3 w-3 shrink-0" />
                {c.diy}
              </div>
              <div className="mt-2 text-[12px] font-bold">{c.price}</div>
            </div>
          </div>

          {/* masters */}
          <div className={`self-stretch transition-all duration-500 ${appear(t, T.masters)} ${t >= T.masters ? "" : "absolute"}`}>
            <div className="rounded-2xl bg-white p-2.5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)]">
              <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-bold text-slate-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                {c.mastersTitle}
              </div>
              {c.masters.map((m, i) => {
                const isPicked = i === 0 && selected;
                return (
                  <div
                    key={m.name}
                    className={`flex items-center gap-2 rounded-xl px-1.5 py-1.5 transition-all duration-500 ${isPicked ? "bg-sky-50 ring-2 ring-sky-400" : ""}`}
                    style={{ transitionDelay: t >= T.masters ? "0ms" : `${i * 120}ms` }}
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white ${avatarTones[i % 3]}`}>
                      {m.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center gap-1 text-[12px] font-bold">
                        {m.name}
                        <BadgeCheck className="h-3 w-3 text-sky-500" />
                      </div>
                      <div className="truncate text-[10px] text-slate-500">{m.meta}</div>
                    </div>
                    <div className="text-right leading-tight">
                      <div className="text-[11px] font-bold text-slate-900">{m.eta}</div>
                      <div className="text-[9px] text-indigo-600">{m.tag}</div>
                    </div>
                  </div>
                );
              })}
              {sent && t < T.accepted && (
                <div className="mt-1 flex items-center justify-center gap-1 rounded-lg bg-sky-500 py-1.5 text-[11px] font-semibold text-white">
                  <Check className="h-3 w-3" /> {c.sent}
                </div>
              )}
            </div>
          </div>

          {/* accepted */}
          <div className={`self-stretch transition-all duration-500 ${appear(t, T.accepted)} ${t >= T.accepted ? "" : "absolute"}`}>
            <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-3 text-white shadow-lg shadow-emerald-600/30">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20 text-[12px] font-bold">Е</span>
                <div className="leading-tight">
                  <div className="text-[12.5px] font-bold">{c.accepted}</div>
                  <div className="text-[11px] text-emerald-50">{c.arriving}</div>
                </div>
                <Check className="ml-auto h-5 w-5" />
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white transition-[width] duration-150" style={{ width: `${8 + progress * 80}%` }} />
              </div>
              <div className="mt-2 text-[10.5px] text-emerald-50">{c.arrivingNote}</div>
            </div>
          </div>
        </div>

        {/* composer */}
        <div className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-3 pb-5 pt-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100">
            <Camera className="h-4 w-4 text-slate-600" />
          </span>
          <span className="flex h-9 flex-1 items-center rounded-full bg-slate-100 px-3 text-[11px] text-slate-400">…</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100">
            <Mic className="h-4 w-4 text-slate-600" />
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0a0f1c]">
            <Send className="h-4 w-4 text-white" />
          </span>
        </div>
      </div>
    </div>
  );
}

function Bubble({ children, className, side }: { children: React.ReactNode; className: string; side: "left" | "right" }) {
  return (
    <div className={`transition-all duration-500 ${side === "right" ? "self-end" : "self-start"} ${className}`}>{children}</div>
  );
}
