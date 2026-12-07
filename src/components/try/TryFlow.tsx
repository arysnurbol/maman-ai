"use client";

import { ArrowLeft, ArrowRight, Camera, Check, ImagePlus, Loader2, Mic, MicOff, Sparkles, Video, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/site/primitives";
import type { Content } from "@/lib/content";
import type { Diagnosis } from "@/lib/diagnosis-schema";
import { type Locale, localeTag } from "@/lib/i18n";
import type { MatchedMaster } from "@/lib/masters";
import { maskKzPhone, normalizeKzPhone } from "@/lib/phone";
import { MAX_FRAMES, type MediaItem, processFiles } from "./media";
import { BottomBar } from "./BottomBar";
import { ResultView } from "./ResultView";

export type TryProps = {
  lang: Locale;
  t: Content["try"];
  categories: { key: string; title: string; soon: boolean }[];
  districts: { id: string; name: string }[];
};

type ApiResult = { id: string; diagnosis: Diagnosis; masters: MatchedMaster[]; demoAi: boolean; demoMasters: boolean };
type Stage = "input" | "analyzing" | "result" | "contact" | "done";

const DISTRICT_KEY = "maman:district";

export function TryFlow({ lang, t, categories, districts }: TryProps) {
  const [stage, setStage] = useState<Stage>("input");
  const [category, setCategory] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [district, setDistrict] = useState(districts[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busyFiles, setBusyFiles] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [masterId, setMasterId] = useState<string | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // category from ?category=… (category cards on the landing page) and remembered district
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category");
    const saved = localStorage.getItem(DISTRICT_KEY);
    // browser-only values have to be read after hydration, so this one-time sync is intended
    /* eslint-disable react-hooks/set-state-in-effect */
    if (fromUrl && categories.some((c) => c.key === fromUrl)) setCategory(fromUrl);
    if (saved && districts.some((d) => d.id === saved)) setDistrict(saved);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [categories, districts]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stage]);

  const framesUsed = media.reduce((n, m) => n + m.frames.length, 0);
  const stepIndex = stage === "input" || stage === "analyzing" ? 0 : stage === "result" ? 1 : 2;

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setError(null);
    if (framesUsed >= MAX_FRAMES) return setError(t.errorTooMany);
    setBusyFiles(true);
    const { items, failed, overflow } = await processFiles(Array.from(list), MAX_FRAMES - framesUsed);
    setBusyFiles(false);
    setMedia((prev) => [...prev, ...items]);
    if (failed) setError(t.errorFile);
    else if (overflow) setError(t.errorTooMany);
  }

  async function analyze() {
    if (!text.trim() && media.length === 0) return setError(t.errorEmpty);
    setError(null);
    setStage("analyzing");
    localStorage.setItem(DISTRICT_KEY, district);
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          text: text.trim(),
          category,
          district,
          images: media.flatMap((m) => m.frames).map((data) => ({ data, mediaType: "image/jpeg" })),
        }),
      });
      if (!res.ok) throw new Error(res.status === 429 ? "rate" : res.status === 400 ? "empty" : "server");
      const data = (await res.json()) as ApiResult;
      setResult(data);
      setMasterId(data.masters.find((m) => m.online)?.id ?? null);
      setStage("result");
    } catch (e) {
      const kind = (e as Error).message;
      setError(kind === "rate" ? t.errorRate : kind === "empty" ? t.errorEmpty : t.errorServer);
      setStage("input");
    }
  }

  return (
    <div className="min-h-dvh bg-paper text-ink-900">
      <div ref={topRef} className="scroll-mt-0" />
      {/* top bar: brand, back, progress */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4">
          <Link href={`/${lang}`} className="flex min-h-11 items-center gap-2 rounded-full pr-3 text-[16px] font-semibold text-slate-600 hover:text-ink-900">
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">{t.back}</span>
          </Link>
          <div className="[&_span]:!text-ink-900">
            <Logo href={`/${lang}`} dark={false} />
          </div>
          <span className="min-w-11 text-right text-[15px] font-bold tabular-nums text-slate-500">{stepIndex + 1}/3</span>
        </div>
        <div className="h-1 bg-slate-100">
          <div className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-500" style={{ width: `${((stepIndex + 1) / 3) * 100}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-40 pt-8">
        {stage === "input" && (
          <InputStage
            t={t}
            lang={lang}
            categories={categories}
            districts={districts}
            category={category}
            setCategory={setCategory}
            text={text}
            setText={setText}
            media={media}
            removeMedia={(id) => setMedia((prev) => prev.filter((m) => m.id !== id))}
            addFiles={addFiles}
            busyFiles={busyFiles}
            district={district}
            setDistrict={setDistrict}
            error={error}
            onSubmit={analyze}
          />
        )}

        {stage === "analyzing" && <Analyzing t={t} preview={media[0]?.preview} />}

        {stage === "result" && result && (
          <ResultView
            t={t}
            lang={lang}
            result={result}
            masterId={masterId}
            setMasterId={setMasterId}
            onRefine={() => setStage("input")}
            onContinue={() => setStage("contact")}
          />
        )}

        {stage === "contact" && result && (
          <ContactStage
            t={t}
            lang={lang}
            result={result}
            district={districts.find((d) => d.id === district)?.name ?? district}
            master={result.masters.find((m) => m.id === masterId) ?? null}
            onBack={() => setStage("result")}
            onDone={(id) => {
              setLeadId(id);
              setStage("done");
            }}
          />
        )}

        {stage === "done" && (
          <div className="flex flex-col items-center pt-10 text-center" role="status">
            <span className="mb-6 grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
              <Check className="h-10 w-10" />
            </span>
            <h1 className="font-display text-3xl font-semibold">{t.successTitle}</h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">{t.successText}</p>
            {leadId && (
              <p className="mt-6 rounded-2xl bg-white px-6 py-4 text-lg ring-1 ring-slate-200">
                {t.successNumber}: <b className="tabular-nums">{leadId}</b>
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setStage("input");
                setText("");
                setMedia([]);
                setResult(null);
                setLeadId(null);
              }}
              className="mt-10 min-h-14 rounded-2xl bg-ink-900 px-8 text-[17px] font-bold text-white"
            >
              {t.restart}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ───────────────────────── Step 1: describe ───────────────────────── */

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechCtor = new () => SpeechRecognitionLike;
const speechCtor = (): SpeechCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const noopSubscribe = () => () => {};

function useSpeech(lang: Locale, onFinal: (text: string) => void) {
  // false on the server, real value in the browser — without a hydration mismatch
  const supported = useSyncExternalStore(noopSubscribe, () => Boolean(speechCtor()), () => false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  useEffect(() => {
    const Ctor = speechCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = localeTag[lang];
    rec.interimResults = false;
    rec.continuous = true;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) onFinalRef.current(e.results[i][0].transcript.trim());
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    return () => rec.stop();
  }, [lang]);

  const toggle = () => {
    const rec = recRef.current;
    if (!rec) return;
    if (listening) rec.stop();
    else {
      rec.start();
      setListening(true);
    }
  };
  return { supported, listening, toggle };
}

function InputStage(props: {
  t: Content["try"];
  lang: Locale;
  categories: TryProps["categories"];
  districts: TryProps["districts"];
  category: string | null;
  setCategory: (v: string | null) => void;
  text: string;
  setText: (v: string | ((p: string) => string)) => void;
  media: MediaItem[];
  removeMedia: (id: string) => void;
  addFiles: (files: FileList | null) => void;
  busyFiles: boolean;
  district: string;
  setDistrict: (v: string) => void;
  error: string | null;
  onSubmit: () => void;
}) {
  const { t, lang, categories, districts, category, setCategory, text, setText, media, removeMedia, addFiles, busyFiles, district, setDistrict, error, onSubmit } = props;
  const fileRef = useRef<HTMLInputElement>(null);
  const speech = useSpeech(lang, (spoken) => setText((prev) => (prev ? `${prev} ${spoken}` : spoken)));
  const framesUsed = media.reduce((n, m) => n + m.frames.length, 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-8"
    >
      <div>
        <h1 className="font-display text-[32px] font-semibold leading-tight tracking-tight md:text-[40px]">{t.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">{t.subtitle}</p>
      </div>

      {/* photo first: it is the fastest way to explain a problem */}
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 md:p-6">
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold">{t.mediaLabel}</h2>
          <span className="text-[15px] tabular-nums text-slate-500">
            {framesUsed}/{MAX_FRAMES}
          </span>
        </div>
        <p className="mb-4 text-[16px] text-slate-500">{t.mediaHint}</p>
        <div className="grid grid-cols-3 gap-3">
          {media.map((m) => (
            <div key={m.id} className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.preview} alt="" className="h-full w-full object-cover" />
              {m.kind === "video" && (
                <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-xs font-semibold text-white">
                  <Video className="h-3.5 w-3.5" /> ×{m.frames.length}
                </span>
              )}
              <button
                type="button"
                onClick={() => removeMedia(m.id)}
                aria-label={t.removeMedia}
                className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ))}
          {framesUsed < MAX_FRAMES && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busyFiles}
              className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/60 text-sky-700 transition hover:bg-sky-50 ${media.length === 0 ? "col-span-3 aspect-auto min-h-40" : ""}`}
            >
              {busyFiles ? <Loader2 className="h-8 w-8 animate-spin" /> : media.length === 0 ? <Camera className="h-10 w-10" /> : <ImagePlus className="h-7 w-7" />}
              <span className="text-[17px] font-bold">{t.addMedia}</span>
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-[15px] leading-snug text-amber-900">💡 {t.mediaTip}</p>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 md:p-6">
        <label htmlFor="problem" className="mb-3 block text-xl font-bold">
          {t.describeLabel}
        </label>
        <div className="relative">
          <textarea
            id="problem"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.describePlaceholder}
            rows={4}
            maxLength={2000}
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 pr-16 text-lg leading-relaxed outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
          />
          {speech.supported && (
            <button
              type="button"
              onClick={speech.toggle}
              aria-label={speech.listening ? t.voiceStop : t.voiceStart}
              title={speech.listening ? t.voiceStop : t.voiceStart}
              className={`absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full transition ${
                speech.listening ? "animate-pulse bg-rose-500 text-white" : "bg-ink-900 text-white hover:bg-ink-800"
              }`}
            >
              {speech.listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          )}
        </div>
        {speech.listening && <p className="mt-2 text-[15px] font-semibold text-rose-600">{t.voiceListening}</p>}
        <div className="mt-4">
          <div className="mb-2 text-[15px] text-slate-500">{t.examplesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {t.examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setText(ex)}
                className="min-h-11 rounded-full bg-slate-100 px-4 text-left text-[15px] text-slate-700 transition hover:bg-slate-200"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-200">
          <label htmlFor="category" className="mb-3 block text-lg font-bold">
            {t.categoryLabel}
          </label>
          <select
            id="category"
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value || null)}
            className="min-h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[17px] outline-none focus:border-sky-400"
          >
            <option value="">✨ {t.categoryAuto}</option>
            {categories
              .filter((c) => !c.soon)
              .map((c) => (
                <option key={c.key} value={c.key}>
                  {c.title}
                </option>
              ))}
          </select>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-200">
          <label htmlFor="district" className="mb-3 block text-lg font-bold">
            {t.districtLabel}
          </label>
          <select
            id="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="min-h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[17px] outline-none focus:border-sky-400"
          >
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-5 py-4 text-[17px] font-medium text-rose-700 ring-1 ring-rose-200" role="alert">
          {error}
        </p>
      )}

      <BottomBar>
        <button
          type="submit"
          disabled={busyFiles}
          className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-sun text-lg font-bold text-ink-900 shadow-[0_10px_40px_-10px_rgba(252,201,52,0.8)] transition hover:bg-[#ffd75a] disabled:opacity-60"
        >
          <Sparkles className="h-5 w-5" />
          {t.submit}
          <ArrowRight className="h-5 w-5" />
        </button>
      </BottomBar>
    </form>
  );
}

/* ───────────────────────── Analyzing ───────────────────────── */

function Analyzing({ t, preview }: { t: Content["try"]; preview?: string }) {
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(4);
  useEffect(() => {
    const a = setInterval(() => setI((v) => Math.min(v + 1, t.analyzingSteps.length - 1)), 3200);
    // eases toward 95% so it never looks finished before the answer arrives
    const b = setInterval(() => setProgress((p) => p + (95 - p) * 0.06), 300);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [t.analyzingSteps.length]);

  return (
    <div className="flex flex-col items-center pt-6 text-center" aria-live="polite">
      <div className="relative mb-10 h-64 w-64 overflow-hidden rounded-[36px] bg-ink-900 shadow-2xl shadow-sky-900/30">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover opacity-80" />
        ) : (
          <div className="grid h-full place-items-center">
            <Sparkles className="h-16 w-16 text-sky-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-400/10 to-indigo-500/20" />
        <div className="absolute inset-x-0 top-0 h-10 animate-scan bg-gradient-to-b from-transparent via-sky-300/70 to-transparent" />
        <div className="absolute inset-4 rounded-3xl border-2 border-white/30" />
      </div>
      <h1 className="font-display text-2xl font-semibold">{t.analyzingTitle}</h1>
      <p key={i} className="mt-3 min-h-7 text-lg text-slate-600">
        {t.analyzingSteps[i]}
      </p>
      <div className="mt-8 h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

/* ───────────────────────── Step 3: contact ───────────────────────── */

function ContactStage({
  t,
  lang,
  result,
  district,
  master,
  onBack,
  onDone,
}: {
  t: Content["try"];
  lang: Locale;
  result: ApiResult;
  district: string;
  master: MatchedMaster | null;
  onBack: () => void;
  onDone: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+7 ");
  const [time, setTime] = useState(t.contactTimes[0] ?? "");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const d = result.diagnosis;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError(t.errorName);
    if (!normalizeKzPhone(phone)) return setError(t.errorPhone);
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "client",
          lang,
          name,
          phone,
          time,
          address,
          comment,
          district,
          category: d.category,
          masterId: master?.id ?? null,
          masterName: master?.name ?? null,
          diagnosisId: result.id,
          summary: `${d.item}${d.brand_model ? ` (${d.brand_model})` : ""}: ${d.summary}`.slice(0, 600),
          website,
        }),
      });
      if (res.status === 400) throw new Error("phone");
      if (!res.ok) throw new Error("server");
      const data = (await res.json()) as { id: string };
      onDone(data.id);
    } catch (err) {
      setError((err as Error).message === "phone" ? t.errorPhone : t.errorServer);
      setSending(false);
    }
  }

  const input =
    "min-h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[17px] outline-none transition focus:border-sky-400 focus:bg-white";

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <button type="button" onClick={onBack} className="flex min-h-11 items-center gap-2 text-[16px] font-semibold text-slate-600">
        <ArrowLeft className="h-5 w-5" /> {t.resultTitle}
      </button>
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-tight">{t.contactTitle}</h1>
        <p className="mt-2 text-lg text-slate-600">{t.contactSubtitle}</p>
      </div>

      {master && (
        <div className="flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-slate-200">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-lg font-bold text-white">{master.initials}</span>
          <div className="min-w-0">
            <div className="text-lg font-bold">{master.name}</div>
            <div className="truncate text-[15px] text-slate-500">{d.item} · {master.etaMinutes} {t.minutes}</div>
          </div>
        </div>
      )}

      <div className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-slate-200 md:p-6">
        <label className="block">
          <span className="mb-2 block text-[17px] font-bold">{t.contactName}</span>
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        </label>
        <label className="block">
          <span className="mb-2 block text-[17px] font-bold">{t.contactPhone}</span>
          <input className={input} value={phone} onChange={(e) => setPhone(maskKzPhone(e.target.value))} inputMode="tel" autoComplete="tel" placeholder="+7 7XX XXX XX XX" />
        </label>
        <fieldset>
          <legend className="mb-2 block text-[17px] font-bold">{t.contactTime}</legend>
          <div className="grid grid-cols-3 gap-2">
            {t.contactTimes.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTime(option)}
                aria-pressed={time === option}
                className={`min-h-14 rounded-2xl px-2 text-[16px] font-semibold transition ${
                  time === option ? "bg-ink-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        {/* asked for every job: masters come to it, and couriers pick items up from it */}
        <label className="block">
          <span className="mb-2 block text-[17px] font-bold">{t.contactAddress}</span>
          <input className={input} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" />
        </label>
        <label className="block">
          <span className="mb-2 block text-[17px] font-bold">{t.contactComment}</span>
          <textarea className={`${input} py-3`} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" name="website" />
      </div>

      <p className="px-1 text-[15px] leading-snug text-slate-500">{t.consent}</p>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-5 py-4 text-[17px] font-medium text-rose-700 ring-1 ring-rose-200" role="alert">
          {error}
        </p>
      )}

      <BottomBar>
        <button
          type="submit"
          disabled={sending}
          className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-sun text-lg font-bold text-ink-900 transition hover:bg-[#ffd75a] disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
          {t.contactSubmit}
        </button>
      </BottomBar>
    </form>
  );
}
