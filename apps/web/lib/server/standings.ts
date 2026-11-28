import "server-only";

import { cache } from "react";

import { publicApiAnswer } from "@/lib/server/public";
import type { Standings } from "@/lib/types";

/**
 * The season's player ranking, as anybody may read it: no account, and no
 * row marked as anybody's.
 *
 * Kept for five minutes, like the pages built from it. The table itself only
 * changes when the hourly count runs, so a copy a few minutes old is as good
 * as a live one, and a page that shows it prints the month it is for.
 *
 * Null when it could not be read. The component shows a state for that. A
 * page that would rather keep its last good copy than build one around the
 * gap calls `keepEarlierCopy` itself, as the pages of lists do.
 */

const REVALIDATE_SECONDS = 300;
const TAG = "standings";
const TIMEOUT_MS = 25_000;
const TOP = 10;

// The API is deployed separately, and for some minutes after a change to both
// one is still the version before. An answer missing a part the table cannot
// be drawn without is treated as no answer.
function isRow(value: unknown): boolean {
  const row = value as Record<string, unknown> | null;
  return (
    typeof row === "object" &&
    row !== null &&
    typeof row.rank === "number" &&
    typeof row.player === "string" &&
    typeof row.slips_settled === "number" &&
    typeof row.slips_won === "number" &&
    typeof (row.net_profit as { minor?: unknown } | null)?.minor === "number" &&
    typeof (row.total_staked as { minor?: unknown } | null)?.minor === "number"
  );
}

function isStandings(value: unknown): value is Standings {
  const standings = value as Partial<Standings> | null;
  return (
    typeof standings === "object" &&
    standings !== null &&
    typeof standings.season === "string" &&
    typeof standings.ends_at === "string" &&
    typeof standings.ranked_players === "number" &&
    typeof standings.min_volume_to_rank?.display === "string" &&
    Array.isArray(standings.rows) &&
    standings.rows.every(isRow)
  );
}

/** The top ten of this month, asked once however many parts of a page want it. */
export const getStandings = cache(async (): Promise<Standings | null> => {
  const answer = await publicApiAnswer<unknown>(
    `/v1/economy/standings?limit=${TOP}`,
    REVALIDATE_SECONDS,
    { tags: [TAG], timeoutMs: TIMEOUT_MS },
  );
  return answer.status === "ok" && isStandings(answer.data) ? answer.data : null;
});
