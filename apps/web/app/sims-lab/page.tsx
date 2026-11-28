import { notFound } from "next/navigation";

import { BrainSims, type SimName } from "@/components/sims";
import { home } from "@/lib/content";

/**
 * A bench for "The brain on gambling" (components/sims). Development only:
 * it answers 404 in production and is deleted before round 2 ships.
 * `?col=760` sets the column's width, to try the width the front page gives;
 * `?only=nearMiss` shows one explainer, as a page that sets them apart would.
 */

export const metadata = { title: "Sims lab", robots: { index: false, follow: false } };

const NAMES: SimName[] = ["edge", "nearMiss", "random"];

export default async function SimsLab({ searchParams }: { searchParams: Promise<{ col?: string; only?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { col, only } = await searchParams;
  const width = Number(col);
  const one = NAMES.find((name) => name === only);
  return (
    <main id="main" className="flex-1">
      <div className="wrap dp">
        <header className="dp-head">
          <h1>{home.brain.title}</h1>
          <p className="dp-lede">{home.brain.lede}</p>
        </header>
        <div style={{ marginTop: 32, maxWidth: width > 0 ? width : undefined }}>
          <BrainSims only={one} />
        </div>
      </div>
    </main>
  );
}
