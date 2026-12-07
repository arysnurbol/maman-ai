import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { isLocale, locales } from "@/lib/i18n";
import { bodyFont, headingFont } from "../fonts";
import "../globals.css";


export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#05070d",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getContent(lang);
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
    ),
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${lang}`, languages: { kk: "/kk", ru: "/ru" } },
    openGraph: { title: meta.title, description: meta.description, type: "website", locale: lang === "kk" ? "kk_KZ" : "ru_RU" },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${bodyFont.variable} ${headingFont.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* lets CSS hide scroll-reveal elements only when JS can reveal them again */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh bg-ink-950 text-slate-900">{children}</body>
    </html>
  );
}
