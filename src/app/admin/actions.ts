"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { updateTag } from "next/cache";
import { CONTENT_TAG, type ContentDoc, contentDefaults, mergeWithDefaults, overrideFile } from "@/lib/content";
import { LEADS_FILE, type Lead, type LeadStatus } from "@/lib/leads";
import { readJson, removeJson, updateJson, writeJson } from "@/lib/storage";

type Result<T> = { ok: true; data: T } | { ok: false; error: "not_configured" | "unauthorized" | "invalid" };

const digest = (value: string) => createHash("sha256").update(value).digest();

function check(password: string): Result<null> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return { ok: false, error: "not_configured" };
  // compare fixed-length digests so the check takes the same time for any input
  if (!timingSafeEqual(digest(password), digest(expected))) return { ok: false, error: "unauthorized" };
  return { ok: true, data: null };
}

const docs: ContentDoc[] = ["kk", "ru", "settings"];

export async function login(password: string): Promise<Result<null>> {
  return check(password);
}

export async function loadDoc(password: string, doc: ContentDoc): Promise<Result<{ defaults: unknown; current: unknown; edited: boolean }>> {
  const auth = check(password);
  if (!auth.ok || !docs.includes(doc)) return auth.ok ? { ok: false, error: "invalid" } : auth;
  const defaults = contentDefaults[doc];
  const edited = await readJson<unknown>(overrideFile(doc));
  return { ok: true, data: { defaults, current: edited ? mergeWithDefaults(defaults, edited) : defaults, edited: Boolean(edited) } };
}

export async function saveDoc(password: string, doc: ContentDoc, data: unknown): Promise<Result<null>> {
  const auth = check(password);
  if (!auth.ok) return auth;
  if (!docs.includes(doc) || !data || typeof data !== "object" || JSON.stringify(data).length > 1_000_000) {
    return { ok: false, error: "invalid" };
  }
  // normalise to the default shape: unknown keys are dropped, missing ones restored
  await writeJson(overrideFile(doc), mergeWithDefaults(contentDefaults[doc], data));
  updateTag(CONTENT_TAG);
  return { ok: true, data: null };
}

export async function resetDoc(password: string, doc: ContentDoc): Promise<Result<null>> {
  const auth = check(password);
  if (!auth.ok) return auth;
  if (!docs.includes(doc)) return { ok: false, error: "invalid" };
  await removeJson(overrideFile(doc));
  updateTag(CONTENT_TAG);
  return { ok: true, data: null };
}

export async function listLeads(password: string): Promise<Result<Lead[]>> {
  const auth = check(password);
  if (!auth.ok) return auth;
  return { ok: true, data: (await readJson<Lead[]>(LEADS_FILE)) ?? [] };
}

const statuses: LeadStatus[] = ["new", "in_progress", "done", "rejected"];

export async function setLeadStatus(password: string, id: string, status: LeadStatus): Promise<Result<null>> {
  const auth = check(password);
  if (!auth.ok) return auth;
  if (!statuses.includes(status)) return { ok: false, error: "invalid" };
  await updateJson<Lead[]>(LEADS_FILE, [], (leads) => leads.map((l) => (l.id === id ? { ...l, status } : l)));
  return { ok: true, data: null };
}
