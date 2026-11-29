import { NotOpenYet } from "@/components/NotOpenYet";
import { MainAction } from "@/components/SiteChrome";
import { Standings } from "@/components/Standings";
import { home } from "@/lib/content";

/**
 * This month's ranking: the ranking builder's table (components/Standings,
 * which reads the standings itself and draws its own states), with the line
 * that says what the rank counts and the way into the game beside it.
 *
 * The block's own heading is this section's h2. Its parts are laid out by
 * this page (landing.css, where the block's own box steps aside): on a laptop
 * the heading, this page's words and the block's notes at the left and the
 * table from the split line, so the table has the screen; narrower, the
 * table across the line under the words, and on a tablet or a phone its
 * first five rows, with a line that says so when more are ranked.
 *
 * The button is the main action in its outlined look: the filled one is the
 * header's, the hero's and the close's.
 */
export function Ranking() {
  const ranking = home.ranking;
  return (
    <section className="section lp-ranking" id="ranking" aria-label={ranking.title}>
      <div className="wrap lp-ranking__grid">
        {/* The block's table is the section's visual, a piece of the game's own
            UI (the kit's mark for it: data-visual); the wrapper has no box. */}
        <div className="lp-ranking__block" data-visual="">
          <Standings headingLevel={2} id="front-standings" />
        </div>
        <div className="lp-ranking__say">
          <p className="lp-ranking__counts">{ranking.counts}</p>
          <p className="lp-ranking__note">{ranking.note}</p>
        </div>
        {/* Shown by the stylesheet only where it is true: a screen that lists five of more. */}
        <p className="lp-ranking__five">{ranking.firstFive}</p>
        <div className="lp-ranking__act">
          <MainAction className="btn btn--secondary" fallback={<NotOpenYet />} />
        </div>
      </div>
    </section>
  );
}
