import { cacheLife, cacheTag } from "next/cache";
import kk from "@/content/kk.json";
import ru from "@/content/ru.json";
import settingsDefaults from "@/content/settings.json";
import type { Locale } from "./i18n";
import { readJson } from "./storage";

export type Content = typeof kk;
export type Settings = typeof settingsDefaults;
export type ContentDoc = Locale | "settings";

export const CONTENT_TAG = "cms-content";

export const contentDefaults: { kk: Content; ru: Content; settings: Settings } = {
  kk,
  ru: ru as Content,
  settings: settingsDefaults,
};

export const overrideFile = (doc: ContentDoc) => `content-${doc}.json`;

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/**
 * Overlay an edited document on the defaults. Edited values win, but keys that exist only in
 * the defaults (added in a later release) are kept, so the site never renders a hole.
 * Arrays are taken whole from the edited version: editors add and remove items.
 */
export function mergeWithDefaults<T>(defaults: T, edited: unknown): T {
  const d = defaults as Json;
  const e = edited as Json;
  if (Array.isArray(d)) return (Array.isArray(e) ? e : d) as T;
  if (d && typeof d === "object") {
    if (!e || typeof e !== "object" || Array.isArray(e)) return defaults;
    const out: Record<string, Json> = {};
    for (const key of Object.keys(d)) out[key] = mergeWithDefaults(d[key], e[key]);
    return out as T;
  }
  return (typeof e === typeof d ? e : d) as T;
}

async function loadDoc<T>(doc: ContentDoc, defaults: T): Promise<T> {
  const edited = await readJson<unknown>(overrideFile(doc));
  return edited ? mergeWithDefaults(defaults, edited) : defaults;
}

export async function getContent(lang: Locale): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return loadDoc(lang, contentDefaults[lang]);
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return loadDoc("settings", contentDefaults.settings);
}
