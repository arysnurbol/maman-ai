import { promises as fs } from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";

/**
 * JSON document storage: CMS overrides, leads and diagnoses.
 * - Redis (Upstash via Vercel Marketplace) when its env vars are set — durable, shared by all instances.
 * - Otherwise files in DATA_DIR — for local development or a server with a persistent disk.
 */
const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;
const key = (name: string) => `maman:${name}`;

// Vercel functions can only write to /tmp (ephemeral, per instance) — without Redis, data there is lost.
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/maman-data" : path.join(process.cwd(), ".data"));
// Runtime data, not source: the ignore comments below stop the bundler from tracing the whole project.
const file = (name: string) => path.join(/*turbopackIgnore: true*/ DATA_DIR, name);

export async function readJson<T>(name: string): Promise<T | null> {
  if (redis) return redis.get<T>(key(name));
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ file(name), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  if (redis) {
    await redis.set(key(name), data);
    return;
  }
  const target = file(name);
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(/*turbopackIgnore: true*/ tmp, target); // atomic replace: readers never see a half-written file
}

export async function removeJson(name: string): Promise<void> {
  if (redis) {
    await redis.del(key(name));
    return;
  }
  await fs.rm(/*turbopackIgnore: true*/ file(name), { force: true });
}

// Several server instances share Redis: a short lock keeps two simultaneous leads from overwriting each other.
async function withRedisLock<T>(name: string, run: () => Promise<T>): Promise<T> {
  const lock = key(`lock:${name}`);
  const owner = crypto.randomUUID();
  for (let attempt = 0; !(await redis!.set(lock, owner, { nx: true, px: 5000 })); attempt++) {
    if (attempt >= 50) throw new Error(`storage lock busy: ${name}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  try {
    return await run();
  } finally {
    if ((await redis!.get(lock)) === owner) await redis!.del(lock);
  }
}

// Serialize read-modify-write cycles within this process so concurrent leads aren't lost.
let queue: Promise<unknown> = Promise.resolve();
export function updateJson<T>(name: string, fallback: T, update: (current: T) => T): Promise<T> {
  const cycle = async () => {
    const next = update((await readJson<T>(name)) ?? fallback);
    await writeJson(name, next);
    return next;
  };
  const run = queue.then(() => (redis ? withRedisLock(name, cycle) : cycle()));
  queue = run.catch(() => undefined);
  return run;
}
