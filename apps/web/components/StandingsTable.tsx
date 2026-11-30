import "./standings.css";

import { Figure } from "@/components/viz/Figure";
import { t } from "@/lib/copy";
import { signedPoints } from "@/lib/format";
import type { LeaderboardRow } from "@/lib/types";

/**
 * The player ranking as a table, for the public page and the signed-in view.
 *
 * No state and no hooks, so a server component and a client component can
 * both draw it. Each player is a first initial and a short code, never a
 * name. The bar in the last column is net points against the leader's, so
 * sizes compare at a glance; the figure beside it says the same in numbers,
 * which is why the bar is hidden from a screen reader. The top three are set
 * apart by a tint and a larger rank, and by nothing else: no medals, no
 * celebration.
 */

type Props = {
  rows: LeaderboardRow[];
  /** Names the table to a screen reader (the caption). */
  caption: string;
  /** The reader's own row when it is not among `rows`: it follows the table. */
  ownRow?: LeaderboardRow | null;
  /** The element that labels the table's region, usually its heading. */
  labelledBy: string;
};

/** "S · 4F2A" as its two parts, so the code can be set in the mono face. */
function splitLabel(label: string): { initial: string; code: string } {
  const at = label.indexOf("·");
  if (at === -1) return { initial: label, code: "" };
  return { initial: label.slice(0, at).trim(), code: label.slice(at + 1).trim() };
}

function Row({ row, scale }: { row: LeaderboardRow; scale: number }) {
  const { initial, code } = splitLabel(row.player);
  const net = row.net_profit.minor;
  const share = net > 0 && scale > 0 ? Math.max(2, Math.round((net / scale) * 100)) : 0;
  return (
    <tr
      data-top={row.rank !== null && row.rank <= 3 ? "" : undefined}
      data-me={row.is_me ? "" : undefined}
      aria-current={row.is_me ? "true" : undefined}
    >
      <td className="st-rank">
        {row.rank ?? (
          <>
            <span aria-hidden="true">–</span>
            <span className="sr-only">{t.notRanked}</span>
          </>
        )}
      </td>
      <th scope="row" className="st-player">
        <span className="st-label">
          <span className="st-initial">{initial}</span>
          {code ? <span className="st-code">{code}</span> : null}
          {row.is_me ? <span className="st-you">{t.you}</span> : null}
        </span>
      </th>
      <td className="st-num st-settled">{row.slips_settled}</td>
      <td className="st-num">
        {row.slips_won}
        <span className="st-of">{t.rightOf(row.slips_settled)}</span>
      </td>
      <td className="st-net">
        <Figure text={signedPoints(net)} className="st-net__fig" />
        <span className="st-bar" aria-hidden="true">
          <span style={{ width: `${share}%` }} />
        </span>
      </td>
    </tr>
  );
}

export function StandingsTable({ rows, caption, ownRow = null, labelledBy }: Props) {
  const scale = Math.max(0, ...rows.map((row) => row.net_profit.minor), ownRow?.net_profit.minor ?? 0);
  return (
    <div className="st-wrap" role="region" aria-labelledby={labelledBy} tabIndex={0}>
      <table className="st-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="st-rank">
              {t.colRank}
            </th>
            <th scope="col">{t.colPlayer}</th>
            <th scope="col" className="st-num st-settled">
              {t.colSettled}
            </th>
            <th scope="col" className="st-num">
              {t.colRight}
            </th>
            <th scope="col" className="st-net">
              {t.colNet}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Row key={`${row.rank}-${row.player}`} row={row} scale={scale} />
          ))}
        </tbody>
        {ownRow ? (
          <tbody className="st-own">
            <tr>
              <th scope="rowgroup" colSpan={5} className="st-own__head">
                {t.standingsYourRow}
              </th>
            </tr>
            <Row row={ownRow} scale={scale} />
          </tbody>
        ) : null}
      </table>
    </div>
  );
}
