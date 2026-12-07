import { LEADS_FILE, LeadSchema, type Lead } from "@/lib/leads";
import { allow, clientIp } from "@/lib/rate-limit";
import { updateJson } from "@/lib/storage";

export async function POST(request: Request) {
  if (!allow(`leads:${clientIp(request)}`, 10, 10 * 60_000)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = LeadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const phoneIssue = parsed.error.issues.some((i) => i.message === "invalid_phone");
    return Response.json({ error: phoneIssue ? "phone" : "bad_request" }, { status: 400 });
  }

  const { website, ...data } = parsed.data;
  const newId = () => `MA-${Math.floor(10000 + Math.random() * 90000)}`;
  // Honeypot filled in: pretend success so bots don't retry, but store nothing.
  if (website) return Response.json({ id: newId() });

  let id = newId();
  await updateJson<Lead[]>(LEADS_FILE, [], (leads) => {
    while (leads.some((l) => l.id === id)) id = newId(); // short, human-readable and unique
    const lead: Lead = { ...data, id, createdAt: new Date().toISOString(), status: "new" };
    return [lead, ...leads];
  });
  return Response.json({ id });
}
