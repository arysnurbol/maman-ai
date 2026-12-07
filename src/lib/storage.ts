import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * File-based storage for the MVP: CMS overrides and leads live as JSON in DATA_DIR.
 * Works locally and on any server with a persistent disk. On serverless hosting
 * (e.g. Vercel) the filesystem is ephemeral — swap these two functions for a database.
 */
// Vercel functions can only write to /tmp (ephemeral, per instance) — set DATA_DIR or move to a database for durable data.
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/maman-data" : path.join(process.cwd(), ".data"));
// Runtime data, not source: the ignore comments below stop the bundler from tracing the whole project.
const file = (name: string) => path.join(/*turbopackIgnore: true*/ DATA_DIR, name);

export async function readJson<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ file(name), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  const target = file(name);
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(/*turbopackIgnore: true*/ tmp, target); // atomic replace: readers never see a half-written file
}

export async function removeJson(name: string): Promise<void> {
  await fs.rm(/*turbopackIgnore: true*/ file(name), { force: true });
}

// Serialize read-modify-write cycles within this process so concurrent leads aren't lost.
let queue: Promise<unknown> = Promise.resolve();
export function updateJson<T>(name: string, fallback: T, update: (current: T) => T): Promise<T> {
  const run = queue.then(async () => {
    const next = update((await readJson<T>(name)) ?? fallback);
    await writeJson(name, next);
    return next;
  });
  queue = run.catch(() => undefined);
  return run;
}
