import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TryFlow } from "@/components/try/TryFlow";
import { getContent, getSettings } from "@/lib/content";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/try">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const c = await getContent(lang);
  return { title: `${c.try.title} · Maman AI`, description: c.try.subtitle };
}

export default async function TryPage({ params }: PageProps<"/[lang]/try">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [c, settings] = await Promise.all([getContent(lang), getSettings()]);
  return (
    <TryFlow
      lang={lang}
      t={c.try}
      categories={c.categories.items.map((i) => ({ key: i.key, title: i.title, soon: i.soon }))}
      districts={settings.districts.map((d) => ({ id: d.id, name: d[lang] }))}
    />
  );
}
