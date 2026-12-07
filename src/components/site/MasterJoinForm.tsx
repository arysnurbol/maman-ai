"use client";

import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import type { Content } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { maskKzPhone, normalizeKzPhone } from "@/lib/phone";

type Props = {
  lang: Locale;
  c: Content["masters"];
  categories: { key: string; title: string }[];
  errors: { phone: string; name: string; server: string };
};

const field =
  "min-h-14 w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 text-[17px] text-white placeholder:text-white/30 outline-none transition focus:border-sky-300/60 focus:bg-white/10";

export function MasterJoinForm({ lang, c, categories, errors }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+7 ");
  const [city, setCity] = useState(c.cities[0] ?? "");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [experience, setExperience] = useState("3");
  const [hasCar, setHasCar] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const toggle = (key: string) =>
    setSpecialties((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError(errors.name);
    if (!normalizeKzPhone(phone)) return setError(errors.phone);
    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "master",
          lang,
          name,
          phone,
          city,
          specialties,
          experience: Math.max(0, Math.min(60, Number.parseInt(experience, 10) || 0)),
          hasCar,
          website,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
    } catch {
      setState("idle");
      setError(errors.server);
    }
  }

  if (state === "done") {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 text-center" role="status">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40">
          <Check className="h-8 w-8" />
        </span>
        <p className="max-w-sm text-xl font-semibold text-white">{c.success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h3 className="font-display text-2xl font-semibold text-white">{c.formTitle}</h3>
        <p className="mt-2 text-[17px] text-white/55">{c.formSubtitle}</p>
      </div>

      <label className="block">
        <span className="mb-2 block text-[15px] font-semibold text-white/80">{c.name}</span>
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[15px] font-semibold text-white/80">{c.phone}</span>
          <input
            className={field}
            value={phone}
            onChange={(e) => setPhone(maskKzPhone(e.target.value))}
            inputMode="tel"
            autoComplete="tel"
            placeholder="+7 7XX XXX XX XX"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[15px] font-semibold text-white/80">{c.city}</span>
          <select className={`${field} appearance-none`} value={city} onChange={(e) => setCity(e.target.value)}>
            {c.cities.map((option) => (
              <option key={option} value={option} className="bg-ink-900">
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset>
        <legend className="mb-2 block text-[15px] font-semibold text-white/80">{c.specialties}</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const on = specialties.includes(cat.key);
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => toggle(cat.key)}
                aria-pressed={on}
                className={`min-h-11 rounded-full px-4 text-[15px] font-medium transition ${
                  on ? "bg-sky-400 text-ink-900" : "bg-white/[0.06] text-white/70 ring-1 ring-white/10 hover:bg-white/10"
                }`}
              >
                {on && <Check className="-ml-1 mr-1 inline h-4 w-4" />}
                {cat.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[15px] font-semibold text-white/80">{c.experience}</span>
          <input className={field} value={experience} onChange={(e) => setExperience(e.target.value.replace(/\D/g, "").slice(0, 2))} inputMode="numeric" />
        </label>
        <label className="flex min-h-14 cursor-pointer items-center gap-3 self-end rounded-2xl border border-white/10 bg-white/[0.06] px-4 text-[17px] text-white/80">
          <input type="checkbox" checked={hasCar} onChange={(e) => setHasCar(e.target.checked)} className="h-5 w-5 accent-sky-400" />
          {c.hasCar}
        </label>
      </div>

      {/* honeypot — hidden from people, bots fill it */}
      <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" name="website" />

      {error && (
        <p className="rounded-xl bg-rose-500/15 px-4 py-3 text-[15px] text-rose-200" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending"}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-sun text-[17px] font-bold text-ink-900 transition hover:bg-[#ffd75a] disabled:opacity-70"
      >
        {state === "sending" && <Loader2 className="h-5 w-5 animate-spin" />}
        {c.submit}
      </button>
    </form>
  );
}
