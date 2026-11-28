"use client";

import { useEffect, useState } from "react";

import { usePlayer } from "@/components/PlayerProvider";
import { StandingsTable } from "@/components/StandingsTable";
import { getLeaderboard } from "@/lib/api";
import { errorMessage, t } from "@/lib/copy";
import { dateUtc, ordinal, points, seasonName, signedPoints } from "@/lib/format";
import type { Leaderboard } from "@/lib/types";

/**
 * The month's player ranking, with the reader's own row marked and always in
 * view: inside the table when they are in the top rows, after it when they
 * are not. No prizes, nothing to chase: the table exists to give being right
 * something to show for itself. Net points are ink either way; a loss is not
 * drawn red, nor a gain green.
 */
export function LeaderboardPanel() {
  const { refresh } = usePlayer();
  const [board, setBoard] = useState<Leaderboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getLeaderboard().then((result) => {
      if (cancelled) return;
      if (result.ok) setBoard(result.data);
      else {
        if (result.status === 401) void refresh();
        setError(errorMessage(result.code));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  if (error) {
    return (
      <p role="alert" className="gm-note gm-error">
        {error}
      </p>
    );
  }
  if (!board) {
    return (
      <p className="gm-loading" role="status">
        {t.loading}
      </p>
    );
  }

  const season = seasonName(board.season);
  const minimumMinor = board.min_volume_to_rank.minor;
  const stakedMinor = board.my_total_staked.minor;
  const ranked = board.my_rank !== null && board.my_rank !== undefined;
  const inTable = board.rows.some((row) => row.is_me);
  const ownRow = board.me && !inTable && board.me.rank !== null ? board.me : null;
  const progress = minimumMinor > 0 ? Math.min(100, Math.round((stakedMinor / minimumMinor) * 100)) : 100;

  return (
    <section className="gm-feed" aria-labelledby="gm-board-title">
      <div className="gm-panel grid gap-5">
        <header className="grid gap-1">
          <h2 id="gm-board-title" className="gm-h">
            {t.leaderboardTitle(season)}
          </h2>
          <p className="gm-small">{t.leaderboardEnds(dateUtc(board.ends_at))}</p>
        </header>

        {/* Where the reader stands, in a sentence, then what is left to be ranked. */}
        <div className="gm-note gm-note--line gm-standing">
          {ranked && board.my_rank !== null ? (
            <p className="gm-standing__line">
              {t.rankingYou(ordinal(board.my_rank), board.ranked_players)}
            </p>
          ) : stakedMinor > 0 ? (
            <>
              <p className="gm-standing__line">{t.leaderboardUnranked}</p>
              <div className="gm-progress">
                <progress
                  value={Math.min(stakedMinor, minimumMinor)}
                  max={minimumMinor}
                  aria-valuetext={`${progress}%`}
                  aria-label={t.rankingProgress(points(stakedMinor), points(minimumMinor))}
                />
                <p className="gm-small">{t.rankingProgress(points(stakedMinor), points(minimumMinor))}</p>
              </div>
              <p className="gm-small">{t.rankingProgressHelp(points(minimumMinor))}</p>
            </>
          ) : (
            <>
              <p className="gm-standing__line">{t.rankingNone}</p>
              <p className="gm-small">{t.rankingProgressHelp(points(minimumMinor))}</p>
            </>
          )}
          {stakedMinor > 0 ? (
            <p className="gm-small mt-1">
              {t.leaderboardYourNet(signedPoints(board.my_net_profit.minor), points(stakedMinor))}
            </p>
          ) : null}
        </div>

        {board.rows.length === 0 ? (
          <p className="gm-empty">{t.leaderboardEmpty}</p>
        ) : (
          <StandingsTable
            rows={board.rows}
            ownRow={ownRow}
            caption={t.leaderboardCaption(season)}
            labelledBy="gm-board-title"
          />
        )}

        <div className="gm-meaning">
          <h3 className="gm-h gm-h--sm">{t.rankingMeaningTitle}</h3>
          <dl>
            {t.rankingMeaning.map(([term, meaning]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
