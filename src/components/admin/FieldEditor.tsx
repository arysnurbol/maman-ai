"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Friendly names for common keys; anything else is shown as the key itself. */
const keyLabels: Record<string, string> = {
  title: "Тақырып",
  subtitle: "Тақырыпша",
  eyebrow: "Үстіңгі белгі",
  text: "Мәтін",
  description: "Сипаттама",
  items: "Элементтер",
  steps: "Қадамдар",
  cta: "Батырма мәтіні",
  ctaPrimary: "Негізгі батырма",
  ctaSecondary: "Екінші батырма",
  badge: "Белгі",
  q: "Сұрақ",
  a: "Жауап",
  label: "Белгі",
  name: "Атауы",
  soon: "«Жақында» белгісі",
  key: "Кілт (өзгертпеңіз)",
  kk: "Қазақша",
  ru: "Орысша",
  lat: "Ендік",
  lng: "Бойлық",
  old: "Әдеттегі жол",
  new: "Maman AI",
  titleA: "Тақырып, 1-бөлік",
  titleB: "Тақырып, 2-бөлік",
  titleHighlight: "Тақырып, түрлі түсті бөлік",
  trust: "Сенім белгілері (батырма астында)",
  stageCaption: "Анимация сипаттамасы (экран оқитын құрылғыларға)",
  how: "«Қалай жұмыс істейді» сілтемесі",
  ai: "«AI мүмкіндіктері» сілтемесі",
  masters: "Мамандар",
  faq: "«Сұрақтар» сілтемесі",
  menu: "Мәзір батырмасы",
  close: "Жабу батырмасы",
  benefits: "Артықшылықтар",
  rows: "Жолдар",
  causes: "Себептер",
  p: "Ықтималдық, %",
  meta: "Қосымша ақпарат",
  eta: "Келу уақыты",
  tag: "Тәжірибе белгісі",
  kpis: "Көрсеткіштер",
  value: "Мәні",
  examples: "Мысалдар",
  cities: "Қалалар",
  districts: "Аудандар",
  city: "Қала",
  id: "ID (өзгертпеңіз)",
  fuelPricePerLiter: "Бензин бағасы, ₸/литр",
  fuelLitersPer100km: "Жанармай шығыны, л/100 км",
  busFare: "Автобус жол ақысы, ₸",
  avgCarSpeedKmh: "Көліктің орташа жылдамдығы, км/сағ",
  avgBusSpeedKmh: "Автобустың орташа жылдамдығы, км/сағ",
  courierBase: "Курьер: бастапқы баға, ₸",
  courierPerKm: "Курьер: 1 км бағасы, ₸",
  contactPhone: "Байланыс телефоны",
  contactEmail: "Email",
  whatsapp: "WhatsApp нөмірі (тек цифр)",
  instagram: "Instagram аккаунты",
};

const humanize = (key: string) => keyLabels[key] ?? key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ");

const isPlainObject = (v: Json): v is { [key: string]: Json } => typeof v === "object" && v !== null && !Array.isArray(v);

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100";

export function FieldEditor({ name, value, onChange, depth = 0 }: { name: string; value: Json; onChange: (v: Json) => void; depth?: number }) {
  const label = humanize(name);

  if (typeof value === "string") {
    const long = value.length > 70 || value.includes("\n");
    return (
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">{label}</span>
        {long ? (
          <textarea className={`${inputBase} min-h-24 leading-relaxed`} rows={Math.min(8, Math.ceil(value.length / 70) + 1)} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input className={inputBase} value={value} onChange={(e) => onChange(e.target.value)} readOnly={name === "key"} />
        )}
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">{label}</span>
        <input type="number" step="any" className={inputBase} value={value} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
      </label>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex cursor-pointer items-center gap-3 py-1 text-[14px] font-semibold text-slate-700">
        <input type="checkbox" className="h-5 w-5 accent-sky-500" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
    );
  }

  if (Array.isArray(value)) {
    const move = (from: number, to: number) => {
      if (to < 0 || to >= value.length) return;
      const next = [...value];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      onChange(next);
    };
    const primitive = value.every((v) => typeof v !== "object" || v === null);
    return (
      <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <legend className="px-1 text-[13px] font-bold uppercase tracking-wide text-slate-500">
          {label} <span className="font-medium normal-case text-slate-400">({value.length})</span>
        </legend>
        <div className="space-y-3">
          {value.map((item, i) => (
            <div key={i} className={primitive ? "flex items-start gap-2" : "rounded-xl border border-slate-200 bg-white p-4"}>
              <div className={primitive ? "flex-1" : "mb-3 flex items-center justify-between"}>
                {primitive ? (
                  <FieldEditor name={`#${i + 1}`} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} depth={depth + 1} />
                ) : (
                  <span className="text-[13px] font-bold text-slate-400">#{i + 1}</span>
                )}
                {!primitive && <ItemControls onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} onRemove={() => onChange(value.filter((_, j) => j !== i))} />}
              </div>
              {primitive ? (
                <div className="pt-6">
                  <ItemControls onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
                </div>
              ) : (
                <ObjectFields value={item as { [key: string]: Json }} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} depth={depth + 1} />
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          // a copy of the last item keeps the right shape; the editor then changes the text
          onClick={() => onChange([...value, structuredClone(value[value.length - 1] ?? "")])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50"
        >
          <Plus className="h-4 w-4" /> Қосу
        </button>
      </fieldset>
    );
  }

  if (isPlainObject(value)) {
    return depth === 0 ? (
      <ObjectFields value={value} onChange={onChange} depth={depth} />
    ) : (
      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-[13px] font-bold uppercase tracking-wide text-slate-500">{label}</legend>
        <ObjectFields value={value} onChange={onChange} depth={depth + 1} />
      </fieldset>
    );
  }

  return null;
}

function ObjectFields({ value, onChange, depth }: { value: { [key: string]: Json }; onChange: (v: Json) => void; depth: number }) {
  return (
    <div className="space-y-4">
      {Object.entries(value).map(([key, child]) => (
        <FieldEditor key={key} name={key} value={child} onChange={(v) => onChange({ ...value, [key]: v })} depth={depth} />
      ))}
    </div>
  );
}

function ItemControls({ onUp, onDown, onRemove }: { onUp: () => void; onDown: () => void; onRemove: () => void }) {
  const btn = "grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700";
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" className={btn} onClick={onUp} aria-label="Жоғары">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" className={btn} onClick={onDown} aria-label="Төмен">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" className={`${btn} hover:!bg-rose-50 hover:!text-rose-600`} onClick={onRemove} aria-label="Өшіру">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
