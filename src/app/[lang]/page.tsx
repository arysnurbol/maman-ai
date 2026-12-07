import { notFound } from "next/navigation";
import { Hero } from "@/components/site/Hero";
import { Header } from "@/components/site/Header";
import { Footer, Masters } from "@/components/site/MastersAndFooter";
import { Reveal } from "@/components/site/Reveal";
import { Categories, Compare, Faq, Features, FinalCta, How, Problem, Trust } from "@/components/site/Sections";
import { getContent, getSettings } from "@/lib/content";
import { isLocale } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [c, settings] = await Promise.all([getContent(lang), getSettings()]);

  return (
    <>
      <Header lang={lang} nav={c.nav} />
      <main>
        <Hero lang={lang} c={c} />
        <Problem c={c.problem} />
        <How c={c.how} />
        <Features c={c.features} />
        <Compare c={c.compare} />
        <Categories lang={lang} c={c.categories} />
        <Masters lang={lang} c={c} />
        <Trust c={c.trust} />
        <Faq c={c.faq} />
        <FinalCta lang={lang} c={c.finalCta} />
      </main>
      <Footer lang={lang} c={c} settings={settings} />
      <Reveal />
    </>
  );
}
