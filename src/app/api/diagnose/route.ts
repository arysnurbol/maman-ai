import { z } from "zod";
import { categoryKeys } from "@/lib/categories";
import { getSettings } from "@/lib/content";
import { diagnose, DiagnoseError } from "@/lib/diagnose";
import { locales } from "@/lib/i18n";
import { matchMasters } from "@/lib/masters";
import { allow, clientIp } from "@/lib/rate-limit";
import { writeJson } from "@/lib/storage";

const RequestSchema = z.object({
  lang: z.enum(locales),
  text: z.string().trim().max(2000),
  category: z.enum(categoryKeys).nullable(),
  district: z.string().max(40),
  images: z
    .array(
      z.object({
        // ~1.5 MB per image after client-side compression keeps the body under hosting limits
        data: z.string().max(2_000_000),
        mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      }),
    )
    .max(3),
});

export async function POST(request: Request) {
  if (!allow(`diagnose:${clientIp(request)}`, 8, 10 * 60_000)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const input = parsed.data;
  if (!input.text && input.images.length === 0) {
    return Response.json({ error: "empty" }, { status: 400 });
  }

  const settings = await getSettings();
  try {
    const { diagnosis, demo } = await diagnose({
      lang: input.lang,
      text: input.text,
      category: input.category,
      city: settings.city[input.lang],
      images: input.images,
    });

    const masters = diagnosis.is_service_request
      ? matchMasters({
          category: diagnosis.category,
          searchText: [diagnosis.item, diagnosis.brand_model, diagnosis.summary, input.text].join(" "),
          districtId: input.district,
          lang: input.lang,
          settings,
        })
      : [];

    const id = `D-${crypto.randomUUID().slice(0, 8)}`;
    // Keep every diagnosis (text only, no photos) — this is the dataset that improves the AI later.
    await writeJson(`diagnoses/${id}.json`, {
      id,
      createdAt: new Date().toISOString(),
      lang: input.lang,
      text: input.text,
      selectedCategory: input.category,
      district: input.district,
      imageCount: input.images.length,
      demo,
      diagnosis,
    });

    return Response.json({ id, diagnosis, masters, demoAi: demo, demoMasters: true });
  } catch (error) {
    if (error instanceof DiagnoseError && error.code === "rate_limited") {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }
    console.error("[diagnose] failed", error);
    return Response.json({ error: "server" }, { status: 500 });
  }
}
