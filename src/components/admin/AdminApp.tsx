"use client";

import { Download, ExternalLink, Inbox, Loader2, LogOut, MessageCircle, Phone, RotateCcw, Save, Settings, Type } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { listLeads, loadDoc, login, resetDoc, saveDoc, setLeadStatus } from "@/app/admin/actions";
import type { Lead, LeadStatus } from "@/lib/leads";
import { formatKzPhone } from "@/lib/phone";
import { FieldEditor, type Json } from "./FieldEditor";

type Tab = "kk" | "ru" | "settings" | "leads";
const PASS_KEY = "maman:admin";

const sectionLabels: Record<string, string> = {
  meta: "SEO (Google)",
  nav: "Мәзір",
  hero: "Басты экран",
  demo: "Анимациялық демо",
  problem: "Мәселе",
  how: "Қалай жұмыс істейді",
  features: "AI мүмкіндіктері",
  compare: "Салыстыру",
  categories: "Санаттар",
  masters: "Мамандарға",
  trust: "Сенім",
  faq: "Сұрақтар",
  finalCta: "Соңғы шақыру",
  footer: "Төменгі бөлім",
  try: "Өтінім беру беті",
};

const errorText: Record<string, string> = {
  not_configured: "ADMIN_PASSWORD орнатылмаған. .env.local файлына қосып, серверді қайта іске қосыңыз.",
  unauthorized: "Құпиясөз қате.",
  invalid: "Деректер жарамсыз.",
};

export function AdminApp() {
  const [password, setPassword] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("kk");

  useEffect(() => {
    const saved = sessionStorage.getItem(PASS_KEY);
    if (saved) login(saved).then((r) => r.ok && setPassword(saved));
  }, []);

  if (!password) return <Login onLogin={(p) => { sessionStorage.setItem(PASS_KEY, p); setPassword(p); }} />;

  const tabs: { id: Tab; label: string; icon: typeof Type }[] = [
    { id: "kk", label: "Мазмұн · Қаз", icon: Type },
    { id: "ru", label: "Мазмұн · Рус", icon: Type },
    { id: "settings", label: "Баптаулар", icon: Settings },
    { id: "leads", label: "Өтінімдер", icon: Inbox },
  ];

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
          <span className="font-display text-lg font-semibold">
            maman<span className="text-ai">.ai</span> <span className="text-slate-400">/ admin</span>
          </span>
          <nav className="ml-4 flex gap-1 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[14px] font-semibold transition ${tab === id ? "bg-ink-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="/kk" target="_blank" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-slate-600 hover:bg-slate-100 sm:flex">
              <ExternalLink className="h-4 w-4" /> Сайт
            </a>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(PASS_KEY);
                setPassword(null);
              }}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
              aria-label="Шығу"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {tab === "leads" ? <Leads password={password} /> : <DocEditor key={tab} password={password} doc={tab} />}
      </main>
    </div>
  );
}

function Login({ onLogin }: { onLogin: (p: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="grid min-h-dvh place-items-center bg-ink-950 px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await login(value);
            if (r.ok) onLogin(value);
            else setError(errorText[r.error]);
          });
        }}
        className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl"
      >
        <div className="font-display text-2xl font-semibold">
          maman<span className="text-ai">.ai</span>
        </div>
        <p className="mt-1 text-slate-500">Басқару панелі</p>
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-semibold text-slate-600">Құпиясөз</span>
          <input
            type="password"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-h-12 w-full rounded-xl border border-slate-200 px-4 text-[16px] outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
          />
        </label>
        {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}
        <button disabled={pending} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink-900 font-bold text-white disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Кіру
        </button>
      </form>
    </div>
  );
}

/* ───────────────────────── Content editor ───────────────────────── */

function DocEditor({ password, doc }: { password: string; doc: "kk" | "ru" | "settings" }) {
  const [data, setData] = useState<Record<string, Json> | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [edited, setEdited] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const load = useCallback(
    () =>
      loadDoc(password, doc).then((r) => {
        if (!r.ok) return setMessage({ kind: "error", text: errorText[r.error] });
        const current = r.data.current as Record<string, Json>;
        setData(current);
        setSaved(JSON.stringify(current));
        setEdited(r.data.edited);
        setSection((s) => s ?? (doc === "settings" ? null : Object.keys(current)[0]));
      }),
    [password, doc],
  );

  useEffect(() => {
    load();
  }, [load]);

  const dirty = data !== null && JSON.stringify(data) !== saved;

  const save = useCallback(() => {
    if (!data || !dirty) return;
    start(async () => {
      const r = await saveDoc(password, doc, data);
      if (r.ok) {
        setSaved(JSON.stringify(data));
        setEdited(true);
        setMessage({ kind: "ok", text: "Сақталды. Сайтта бірден жаңарады." });
      } else setMessage({ kind: "error", text: errorText[r.error] });
    });
  }, [data, dirty, password, doc]);

  // Ctrl/Cmd+S saves; leaving with unsaved edits asks first
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [save, dirty]);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(id);
  }, [message]);

  if (!data) {
    return message ? <p className="text-rose-600">{message.text}</p> : <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-slate-400" />;
  }

  const sections = doc === "settings" ? [] : Object.keys(data);
  const editing = section && doc !== "settings" ? data[section] : data;

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {sections.length > 0 && (
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <ul className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-2 ring-1 ring-slate-200 lg:flex-col">
            {sections.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setSection(s)}
                  className={`w-full shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-left text-[14px] font-medium transition ${section === s ? "bg-sky-50 text-sky-800" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  {sectionLabels[s] ?? s}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <div className={sections.length ? "" : "lg:col-span-2"}>
        <div className="sticky top-16 z-20 -mx-4 mb-4 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-slate-100/95 px-4 py-3 backdrop-blur">
          <h1 className="text-lg font-bold">{doc === "settings" ? "Баптаулар: қала, аудандар, бағалар, байланыс" : sectionLabels[section ?? ""] ?? section}</h1>
          {edited && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">өзгертілген</span>}
          <div className="ml-auto flex items-center gap-2">
            {message && <span className={`text-sm font-medium ${message.kind === "ok" ? "text-emerald-600" : "text-rose-600"}`}>{message.text}</span>}
            {edited && (
              <button
                type="button"
                onClick={() => {
                  if (!confirm("Барлық өзгерісті өшіріп, бастапқы мәтінді қайтару керек пе?")) return;
                  start(async () => {
                    const r = await resetDoc(password, doc);
                    if (r.ok) {
                      await load();
                      setMessage({ kind: "ok", text: "Бастапқы нұсқа қайтарылды." });
                    }
                  });
                }}
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[14px] font-semibold text-slate-600 hover:bg-white"
              >
                <RotateCcw className="h-4 w-4" /> Бастапқыға
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={!dirty || pending}
              className="flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2 text-[14px] font-bold text-white transition disabled:opacity-40"
              title="Ctrl+S"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {dirty ? "Сақтау" : "Сақталған"}
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <FieldEditor
            name={section ?? doc}
            value={editing as Json}
            onChange={(v) => setData(section && doc !== "settings" ? { ...data, [section]: v } : (v as Record<string, Json>))}
          />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Leads inbox ───────────────────────── */

const statusLabels: Record<LeadStatus, string> = { new: "Жаңа", in_progress: "Жұмыста", done: "Орындалды", rejected: "Бас тартылды" };
const statusTone: Record<LeadStatus, string> = {
  new: "bg-amber-100 text-amber-800",
  in_progress: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
  rejected: "bg-slate-200 text-slate-600",
};

function Leads({ password }: { password: string }) {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [filter, setFilter] = useState<"all" | "client" | "master">("all");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(
    () =>
      listLeads(password).then((r) => {
        if (r.ok) setLeads(r.data);
        else setError(errorText[r.error]);
      }),
    [password],
  );

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 30_000); // new leads show up without reloading
    return () => clearInterval(id);
  }, [refresh]);

  const shown = useMemo(() => (leads ?? []).filter((l) => filter === "all" || l.type === filter), [leads, filter]);

  const exportCsv = () => {
    const rows = [["id", "type", "createdAt", "status", "name", "phone", "details"]];
    for (const l of shown) {
      const details = l.type === "client" ? `${l.summary} | ${l.address} | ${l.time} | ${l.masterName ?? ""}` : `${l.city} | ${l.specialties.join(", ")} | ${l.experience}y`;
      rows.push([l.id, l.type, l.createdAt, l.status, l.name, formatKzPhone(l.phone), details]);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `maman-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) return <p className="text-rose-600">{error}</p>;
  if (!leads) return <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-slate-400" />;

  const counts = { all: leads.length, client: leads.filter((l) => l.type === "client").length, master: leads.filter((l) => l.type === "master").length };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["all", "client", "master"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-xl px-3.5 py-2 text-[14px] font-semibold ${filter === f ? "bg-ink-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {{ all: "Барлығы", client: "Клиенттер", master: "Мамандар" }[f]} · {counts[f]}
          </button>
        ))}
        <button type="button" onClick={exportCsv} className="ml-auto flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-[14px] font-semibold text-slate-600 ring-1 ring-slate-200">
          <Download className="h-4 w-4" /> CSV
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200">Әзірге өтінім жоқ.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((l) => (
            <article key={l.id} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold">{l.id}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${l.type === "client" ? "bg-indigo-100 text-indigo-800" : "bg-fuchsia-100 text-fuchsia-800"}`}>
                  {l.type === "client" ? "Клиент" : "Маман"}
                </span>
                <span className="text-sm text-slate-400">{new Date(l.createdAt).toLocaleString("kk-KZ")}</span>
                <select
                  value={l.status}
                  onChange={async (e) => {
                    const status = e.target.value as LeadStatus;
                    setLeads((prev) => prev?.map((x) => (x.id === l.id ? { ...x, status } : x)) ?? null);
                    await setLeadStatus(password, l.id, status);
                  }}
                  className={`ml-auto rounded-lg px-2.5 py-1 text-sm font-bold outline-none ${statusTone[l.status]}`}
                >
                  {(Object.keys(statusLabels) as LeadStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {statusLabels[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-lg font-bold">{l.name}</span>
                <a href={`tel:+${l.phone}`} className="flex items-center gap-1.5 font-semibold text-sky-700">
                  <Phone className="h-4 w-4" /> {formatKzPhone(l.phone)}
                </a>
                <a href={`https://wa.me/${l.phone}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-semibold text-emerald-700">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
              {l.type === "client" ? (
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-[15px] text-slate-600 sm:grid-cols-2">
                  <div className="sm:col-span-2"><dt className="inline font-semibold text-slate-800">Мәселе: </dt><dd className="inline">{l.summary}</dd></div>
                  <div><dt className="inline font-semibold text-slate-800">Маман: </dt><dd className="inline">{l.masterName ?? "— (оператор таңдайды)"}</dd></div>
                  <div><dt className="inline font-semibold text-slate-800">Уақыт: </dt><dd className="inline">{l.time}</dd></div>
                  <div><dt className="inline font-semibold text-slate-800">Мекенжай: </dt><dd className="inline">{l.address || "—"} ({l.district})</dd></div>
                  <div><dt className="inline font-semibold text-slate-800">Диагноз: </dt><dd className="inline font-mono text-sm">{l.diagnosisId ?? "—"}</dd></div>
                  {l.comment && <div className="sm:col-span-2"><dt className="inline font-semibold text-slate-800">Қосымша: </dt><dd className="inline">{l.comment}</dd></div>}
                </dl>
              ) : (
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-[15px] text-slate-600 sm:grid-cols-2">
                  <div><dt className="inline font-semibold text-slate-800">Қала: </dt><dd className="inline">{l.city}</dd></div>
                  <div><dt className="inline font-semibold text-slate-800">Тәжірибе: </dt><dd className="inline">{l.experience} жыл · {l.hasCar ? "көлігі бар" : "көлігі жоқ"}</dd></div>
                  <div className="sm:col-span-2"><dt className="inline font-semibold text-slate-800">Мамандығы: </dt><dd className="inline">{l.specialties.join(", ") || "—"}</dd></div>
                </dl>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
