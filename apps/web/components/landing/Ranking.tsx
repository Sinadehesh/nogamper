import { NotOpenYet } from "@/components/NotOpenYet";
import { MainAction } from "@/components/SiteChrome";
import { Standings } from "@/components/Standings";
import { home } from "@/lib/content";

/**
 * This month's ranking: the ranking builder's table (components/Standings,
 * which reads the standings itself and draws its own states), with the line
 * that says what the rank counts and the main action beside it.
 *
 * The block's own heading is this section's h2. Its parts are laid out by
 * this page (landing.css): the heading, this page's words and the block's
 * notes at the left, the table at the right, so the table has the screen.
 */
export function Ranking() {
  const ranking = home.ranking;
  return (
    <section className="section lp-ranking" id="ranking" aria-label={ranking.title}>
      <div className="wrap lp-ranking__grid">
        <Standings headingLevel={2} id="front-standings" />
        <div className="lp-ranking__say">
          <p className="lp-ranking__counts">{ranking.counts}</p>
          <p className="lp-ranking__note">{ranking.note}</p>
          <MainAction fallback={<NotOpenYet />} />
        </div>
      </div>
    </section>
  );
}
