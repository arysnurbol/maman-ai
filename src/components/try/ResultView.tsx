"use client";

import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bus,
  Camera,
  Car,
  ClipboardList,
  Clock,
  Info,
  MapPin,
  Package,
  RefreshCw,
  Sparkles,
  Star,
  Truck,
  UserRound,
  Wrench,
} from "lucide-react";
import type { Content } from "@/lib/content";
import type { Diagnosis } from "@/lib/diagnosis-schema";
import { formatKzt, type Locale } from "@/lib/i18n";
import type { MatchedMaster } from "@/lib/masters";
import { BottomBar } from "./BottomBar";

type Props = {
  t: Content["try"];
  lang: Locale;
  result: { diagnosis: Diagnosis; masters: MatchedMaster[]; demoAi: boolean; demoMasters: boolean };
  masterId: string | null;
  setMasterId: (id: string) => void;
  onRefine: () => void;
  onContinue: () => void;
};

const urgencyStyle: Record<Diagnosis["urgency"], string> = {
  low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  medium: "bg-sky-50 text-sky-700 ring-sky-200",
  high: "bg-amber-50 text-amber-800 ring-amber-200",
  emergency: "bg-rose-600 text-white ring-rose-600",
};

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <section className={`rounded-3xl bg-white p-5 ring-1 ring-slate-200 md:p-6 ${className}`}>{children}</section>
);

const H2 = ({ icon: Icon, children }: { icon: typeof Wrench; children: React.ReactNode }) => (
  <h2 className="mb-4 flex items-center gap-2.5 text-xl font-bold">
    <Icon className="h-5 w-5 text-sky-600" />
    {children}
  </h2>
);

export function ResultView({ t, lang, result, masterId, setMasterId, onRefine, onContinue }: Props) {
  const d = result.diagnosis;
  const kzt = (v: number) => formatKzt(v, lang);

  if (!d.is_service_request) {
    return (
      <div className="space-y-6 pt-4 text-center">
        <Info className="mx-auto h-12 w-12 text-sky-500" />
        <p className="text-xl leading-relaxed">{t.notService}</p>
        <button type="button" onClick={onRefine} className="min-h-14 rounded-2xl bg-ink-900 px-8 text-[17px] font-bold text-white">
          {t.addDetails}
        </button>
      </div>
    );
  }

  const chosen = result.masters.find((m) => m.id === masterId) ?? null;
  const showLogistics = d.service_mode !== "home_visit" && chosen;
  const showVerdict = d.price.verdict !== "not_applicable";

  return (
    <div className="space-y-5">
      {result.demoAi && <DemoNote text={t.demoAiNote} />}

      {/* headline */}
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[15px] font-bold text-indigo-700 ring-1 ring-indigo-100">
            <Sparkles className="h-4 w-4" /> {t.resultTitle}
          </span>
          <span className={`rounded-full px-3 py-1 text-[15px] font-bold ring-1 ${urgencyStyle[d.urgency]}`}>{t.urgency[d.urgency]}</span>
          <span className="text-[15px] text-slate-500">
            {t.confidence}: <b className="text-slate-700">{t.confidenceLevels[d.confidence]}</b>
          </span>
        </div>
        <h1 className="font-display text-[30px] font-semibold leading-tight md:text-[36px]">{d.item}</h1>
        {d.brand_model && <p className="mt-1 text-lg font-medium text-slate-500">{d.brand_model}</p>}
        <p className="mt-4 text-lg leading-relaxed text-slate-700">{d.summary}</p>
      </div>

      {d.safety_warning && (
        <div className="flex gap-3 rounded-3xl bg-rose-50 p-5 text-rose-900 ring-1 ring-rose-200" role="alert">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
          <div>
            <div className="text-lg font-bold">{t.safetyTitle}</div>
            <p className="mt-1 text-[17px] leading-relaxed">{d.safety_warning}</p>
          </div>
        </div>
      )}

      {d.causes.length > 0 && (
        <Card>
          <H2 icon={Sparkles}>{t.causesTitle}</H2>
          <ul className="space-y-5">
            {d.causes.map((cause, i) => (
              <li key={cause.title}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[17px] font-bold">{cause.title}</span>
                  <span className="text-lg font-bold tabular-nums">{cause.probability}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${i === 0 ? "bg-gradient-to-r from-sky-400 to-indigo-500" : "bg-slate-300"}`}
                    style={{ width: `${Math.max(3, Math.min(100, cause.probability))}%` }}
                  />
                </div>
                <p className="mt-2 text-[16px] leading-relaxed text-slate-600">{cause.explanation}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* price + repair-or-replace */}
      <Card>
        <H2 icon={Wrench}>{t.priceTitle}</H2>
        <div className={`grid gap-3 ${d.price.new_min_kzt ? "sm:grid-cols-2" : ""}`}>
          <div className="rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
            <div className="text-[15px] font-semibold text-sky-800">{t.repairLabel}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">
              {kzt(d.price.repair_min_kzt)} – {kzt(d.price.repair_max_kzt)}
            </div>
          </div>
          {d.price.new_min_kzt && d.price.new_max_kzt && (
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <div className="text-[15px] font-semibold text-slate-600">{t.newLabel}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-slate-700">
                {kzt(d.price.new_min_kzt)} – {kzt(d.price.new_max_kzt)}
              </div>
            </div>
          )}
        </div>
        {showVerdict && (
          <div className={`mt-4 rounded-2xl p-4 ${d.price.verdict === "replace" ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
            <div className="text-lg font-bold">{t.verdict[d.price.verdict as keyof typeof t.verdict]}</div>
            <p className="mt-1 text-[16px] leading-relaxed">{d.price.verdict_reason}</p>
          </div>
        )}
        <p className="mt-3 text-[15px] text-slate-500">{t.priceNote}</p>
      </Card>

      {d.diy.possible && d.diy.steps.length > 0 && (
        <Card className="bg-gradient-to-b from-amber-50/60 to-white">
          <H2 icon={Wrench}>{t.diyTitle}</H2>
          <p className="mb-4 text-[16px] text-slate-600">{t.diyIntro}</p>
          <ol className="space-y-3">
            {d.diy.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-[17px] leading-relaxed">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-400 text-[15px] font-bold text-ink-900">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          {d.diy.caution && <p className="mt-4 text-[16px] font-medium text-amber-800">⚠️ {d.diy.caution}</p>}
        </Card>
      )}

      {d.photo_requests.length > 0 && (
        <Card>
          <H2 icon={Camera}>{t.photoRequestsTitle}</H2>
          <ul className="mb-4 space-y-2">
            {d.photo_requests.map((req) => (
              <li key={req} className="flex gap-2 text-[17px] text-slate-700">
                <span className="text-sky-500">•</span> {req}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onRefine}
            className="flex min-h-12 items-center gap-2 rounded-2xl bg-sky-50 px-5 text-[16px] font-bold text-sky-700 ring-1 ring-sky-200 transition hover:bg-sky-100"
          >
            <RefreshCw className="h-4 w-4" /> {t.addDetails}
          </button>
        </Card>
      )}

      {/* the brief the master receives — shows the customer that the master comes prepared */}
      <section className="rounded-3xl bg-ink-900 p-5 text-white md:p-6">
        <h2 className="flex items-center gap-2.5 text-xl font-bold">
          <ClipboardList className="h-5 w-5 text-sky-300" /> {t.briefTitle}
        </h2>
        <p className="mt-1 text-[16px] text-white/55">{t.briefSubtitle}</p>
        <div className="mt-5 rounded-2xl bg-white/5 p-4 text-lg font-bold">{d.master_brief.headline}</div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <BriefList icon={Sparkles} title={t.checks} items={d.master_brief.checks} />
          <BriefList icon={Wrench} title={t.tools} items={d.master_brief.tools} />
          <BriefList icon={Package} title={t.parts} items={d.master_brief.parts.map((p) => (p.note ? `${p.name} — ${p.note}` : p.name))} />
          <div>
            <div className="mb-2 flex items-center gap-2 text-[15px] font-semibold text-white/50">
              <Clock className="h-4 w-4" /> {t.time}
            </div>
            <div className="text-lg font-bold">
              ≈ {d.master_brief.time_estimate_min} {t.minutes}
            </div>
            <div className="mt-2 text-[15px] text-white/55">{t.serviceMode[d.service_mode]}</div>
          </div>
        </div>
        {d.master_brief.notes && <p className="mt-4 text-[16px] text-white/70">{d.master_brief.notes}</p>}
      </section>

      {/* masters */}
      <section>
        <h2 className="text-2xl font-bold">{t.mastersTitle}</h2>
        <p className="mt-1 text-[16px] text-slate-500">{t.mastersSubtitle}</p>
        {result.demoMasters && result.masters.length > 0 && <div className="mt-3"><DemoNote text={t.demoMastersNote} /></div>}
        {result.masters.length === 0 ? (
          <p className="mt-4 rounded-3xl bg-white p-5 text-[17px] leading-relaxed text-slate-600 ring-1 ring-slate-200">{t.mastersEmpty}</p>
        ) : (
          <div className="mt-4 space-y-3" role="radiogroup" aria-label={t.mastersTitle}>
            {result.masters.map((m) => {
              const on = m.id === masterId;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!m.online}
                  onClick={() => setMasterId(m.id)}
                  className={`flex w-full items-start gap-4 rounded-3xl bg-white p-4 text-left transition md:p-5 ${
                    on ? "ring-[3px] ring-sky-400 shadow-lg shadow-sky-100" : "ring-1 ring-slate-200 hover:ring-slate-300"
                  } ${m.online ? "" : "opacity-55"}`}
                >
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-lg font-bold text-white">
                    {m.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 text-lg font-bold">
                      {m.name}
                      {m.verified && (
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-sky-600">
                          <BadgeCheck className="h-4 w-4" /> {t.verified}
                        </span>
                      )}
                    </span>
                    <span className="block text-[15px] text-slate-500">{m.specialty}</span>
                    <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {m.rating.toFixed(1)} · {m.jobs} {t.jobs}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> {m.distanceKm.toLocaleString(lang === "kk" ? "kk-KZ" : "ru-RU")} {t.km}
                      </span>
                    </span>
                    {m.experienceMatch && <span className="mt-2 inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-[14px] font-medium text-indigo-700">{m.highlight}</span>}
                  </span>
                  <span className="shrink-0 text-right">
                    {m.online ? (
                      <>
                        <span className="block text-xl font-bold tabular-nums">{m.etaMinutes}</span>
                        <span className="block text-[13px] text-slate-500">
                          {t.minutes} · {t.eta}
                        </span>
                      </>
                    ) : (
                      <span className="text-[14px] text-slate-500">{t.busyNow}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {showLogistics && (
        <Card>
          <H2 icon={Truck}>{t.logisticsTitle}</H2>
          <p className="mb-4 text-[16px] text-slate-600">{t.logisticsSubtitle}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <LogisticsRow icon={Car} title={t.logistics.car} minutes={chosen.logistics.car.minutes} cost={`${kzt(chosen.logistics.car.cost)} ${t.logistics.fuel}*`} unit={t.minutes} />
            <LogisticsRow icon={Bus} title={t.logistics.bus} minutes={chosen.logistics.bus.minutes} cost={`${kzt(chosen.logistics.bus.cost)}*`} unit={t.minutes} />
            <LogisticsRow icon={Truck} title={t.logistics.courier} minutes={chosen.logistics.courier.minutes} cost={kzt(chosen.logistics.courier.cost)} unit={t.minutes} highlight />
            <LogisticsRow icon={UserRound} title={t.logistics.master} cost={t.logistics.masterNote} unit={t.minutes} />
          </div>
          <p className="mt-3 text-[14px] text-slate-500">* {t.logistics.roundTrip}</p>
        </Card>
      )}

      <BottomBar>
        <button
          type="button"
          onClick={onContinue}
          className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-sun px-4 text-lg font-bold text-ink-900 transition hover:bg-[#ffd75a]"
        >
          {chosen ? `${chosen.name} · ${t.contactTitle}` : t.contactTitle}
          <ArrowRight className="h-5 w-5" />
        </button>
      </BottomBar>
    </div>
  );
}

function DemoNote({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-violet-50 px-4 py-3 text-[15px] text-violet-800 ring-1 ring-violet-100">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      {text}
    </p>
  );
}

function BriefList({ icon: Icon, title, items }: { icon: typeof Wrench; title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[15px] font-semibold text-white/50">
        <Icon className="h-4 w-4" /> {title}
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="text-[16px] leading-snug text-white/90">
            • {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LogisticsRow({
  icon: Icon,
  title,
  minutes,
  cost,
  unit,
  highlight = false,
}: {
  icon: typeof Car;
  title: string;
  minutes?: number;
  cost: string;
  unit: string;
  highlight?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl p-4 ${highlight ? "bg-sky-50 ring-1 ring-sky-200" : "bg-slate-50"}`}>
      <Icon className={`h-6 w-6 shrink-0 ${highlight ? "text-sky-600" : "text-slate-500"}`} />
      <div className="min-w-0 flex-1">
        <div className="text-[16px] font-bold">{title}</div>
        <div className="text-[15px] text-slate-600">{cost}</div>
      </div>
      {minutes !== undefined && (
        <div className="text-right text-lg font-bold tabular-nums">
          {minutes}
          <span className="ml-1 text-[13px] font-medium text-slate-500">{unit}</span>
        </div>
      )}
    </div>
  );
}
