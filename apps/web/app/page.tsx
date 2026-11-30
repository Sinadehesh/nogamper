import "./landing.css";

import { JsonLd } from "@/components/JsonLd";
import { About, AskBand } from "@/components/landing/AskAbout";
import { Brain, BrainGuides } from "@/components/landing/Brain";
import { Close } from "@/components/landing/Close";
import { frontData } from "@/components/landing/data";
import { Faq } from "@/components/landing/Faq";
import { GameSteps } from "@/components/landing/GameSteps";
import { brainGuides } from "@/components/landing/guides";
import { Hero } from "@/components/landing/Hero";
import { KitHead, KitTail } from "@/components/landing/KitScripts";
import { Margin } from "@/components/landing/Margin";
import { Moved } from "@/components/landing/Moved";
import { Ranking } from "@/components/landing/Ranking";
import { Stop } from "@/components/landing/Stop";
import { Terms } from "@/components/landing/Terms";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { landing } from "@/lib/content";
import { organizationLd, pageMetadata, websiteLd } from "@/lib/seo";
import { keepEarlierCopy } from "@/lib/server/public";
import { getStandings } from "@/lib/server/standings";

// Kept for five minutes, like the questions it shows, then built again
// behind the next visitor.
export const revalidate = 300;

export const metadata = pageMetadata({
  title: landing.metaTitle,
  description: landing.metaDescription,
  path: "/",
  absoluteTitle: true,
});

/**
 * The front page, built with the design kit (the redesign's brief and
 * public/assets), in the order a first visit reads it: the hero with one live
 * question in it, a prediction in three steps, what people think will happen,
 * the brain on gambling (three explainers and four guides), stop gambling,
 * the margin, this month's ranking, the questions people ask first, the ask
 * with who is asking, and the close.
 *
 * It shows live figures: one open question whole in the hero, the changes in
 * what people think, and the month's ranking. When those cannot be read, the
 * running site keeps the copy it last built (dated: the changes carry the
 * time they are from) rather than replace it with a page without them; while
 * the site is being built there is no earlier copy, and every part has a
 * state of its own for what it could not read.
 */
export default async function LandingPage() {
  const [data, standings] = await Promise.all([frontData(), getStandings()]);
  if (!data.complete) keepEarlierCopy("The front page's questions");
  // The ranking's own block reads the same answer again (asked once a request).
  if (!standings) keepEarlierCopy("The standings");
  // The one time the page's figures are from (`frontData`'s `asOf`).
  const asOf = data.asOf;
  const guides = brainGuides();

  return (
    <>
      <JsonLd data={websiteLd()} />
      <JsonLd data={organizationLd()} />
      <KitHead />
      <SiteHeader />

      <main id="main">
        <Hero rules={data.rules} hero={data.hero} />
        <GameSteps rules={data.rules} step={data.step} others={data.others} asOf={asOf} />
        <Terms />
        <Moved
          moved={data.moved}
          asOf={asOf}
          band={data.band}
          read={data.moves !== null}
          measuredAt={data.moves?.measured_at ?? null}
        />
        <Brain guides={guides} />
        <BrainGuides guides={guides} />
        <Stop />
        <AskBand />
        <About />
        <Margin rules={data.rules} />
        <Ranking />
        <Faq />
      </main>

      <SiteFooter close={<Close rules={data.rules} />} />
      <KitTail />
    </>
  );
}
