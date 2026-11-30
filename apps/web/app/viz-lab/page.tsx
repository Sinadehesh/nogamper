import { notFound } from "next/navigation";

import {
  BarCompare,
  BigNumber,
  ConcentrationBars,
  HundredField,
  MarginBars,
  OddsByTypeBars,
  ProblemShareField,
} from "@/components/viz";

const TITLE = "Chart parts";
const SHARE_TITLE = "Online casino games or slots have the highest share of users with problematic gambling";
const FIELD_TITLE = "About 1 in 5 players";
export const metadata = { title: "Chart parts (development only)", robots: { index: false, follow: false } };

/** A page to see every chart part on, in development. In production it is a 404. */
export default function VizLab() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main id="main" className="wrap" style={{ display: "grid", gap: "1.5rem", padding: "2rem 0" }}>
      <h1>{TITLE}</h1>
      <div className="card" style={{ padding: "1.25rem" }}>
        <BarCompare
          title={SHARE_TITLE}
          unit="Share of users with problematic gambling"
          kind="share"
          items={[
            { label: "Online casino games or slots", value: 15.8, printed: "15.8%" },
            { label: "Casino gambling", value: 10, printed: "10.0%" },
            { label: "Sports betting", value: 8.9, printed: "8.9%" },
            { label: "Instant lottery or instant-win games", value: 2.6, printed: "2.6%" },
            { label: "Lottery or raffle tickets", value: 2, printed: "2.0%" },
          ]}
          source={{ label: "Tran et al. (2024), The Lancet Public Health", href: "https://hdl.handle.net/10138/592682" }}
        />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <HundredField
          title={FIELD_TITLE}
          count={20}
          what="players of an example game."
          who="Example only."
        />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <BigNumber
          figure="1.2%"
          qualifier="About"
          what="of the world's adults have a gambling disorder."
          who="Adults around the world"
          when="December 2024"
          source={{ label: "World Health Organization", href: "https://www.who.int/news-room/fact-sheets/detail/gambling" }}
        />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <MarginBars rules={{ reference_margin: "0.045", margin: "0", max_legs: 10 }} />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <ProblemShareField />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <ConcentrationBars />
      </div>
      <div className="card" style={{ padding: "1.25rem" }}>
        <OddsByTypeBars />
      </div>
    </main>
  );
}
