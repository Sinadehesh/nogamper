import { StandingsTable } from "@/components/StandingsTable";
import { t } from "@/lib/copy";
import { dateUtc, seasonName } from "@/lib/format";
import { getStandings } from "@/lib/server/standings";

/**
 * This month's player ranking, for any page: the top ten, what the rank
 * counts, and what it takes to be ranked. Reads the standings itself (asked
 * once per request however many parts want them, and kept five minutes).
 *
 * States: a table; a month nobody is ranked in yet; the standings could not
 * be read. Each says what happened. The heading's level is the page's choice.
 */
export async function Standings({
  headingLevel = 2,
  id = "standings",
}: {
  headingLevel?: 2 | 3;
  /** Prefix for the ids this block uses, so two on a page do not collide. */
  id?: string;
}) {
  const standings = await getStandings();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const titleId = `${id}-title`;

  if (standings === null) {
    return (
      <section className="st" aria-labelledby={titleId}>
        <Heading id={titleId} className="dp-h2">
          {t.standingsTitleBare}
        </Heading>
        <p className="dp-empty" role="status">
          {t.standingsUnavailable}
        </p>
      </section>
    );
  }

  const season = seasonName(standings.season);
  const minimum = standings.min_volume_to_rank.display;
  return (
    <section className="st" aria-labelledby={titleId}>
      <header className="st-head">
        <Heading id={titleId} className="dp-h2">
          {t.leaderboardTitle(season)}
        </Heading>
        <p className="dp-sub">{t.standingsLede}</p>
      </header>

      {standings.rows.length === 0 ? (
        <p className="dp-empty">{t.standingsEmpty(minimum)}</p>
      ) : (
        <div className="dp-panel st-panel">
          <p className="st-count">{t.standingsCount(standings.ranked_players)}</p>
          <StandingsTable
            rows={standings.rows}
            caption={t.leaderboardCaption(season)}
            labelledBy={titleId}
          />
        </div>
      )}

      <p className="dp-small">{t.standingsRule(minimum)}</p>
      <p className="dp-small">{t.standingsPlayerHelp}</p>
      <p className="dp-small">
        {t.leaderboardEnds(dateUtc(standings.ends_at))}
        {standings.rows.length > 0 ? ` ${t.standingsBarNote}` : ""}
      </p>
    </section>
  );
}
