import Link from "next/link";

import { AsOf } from "@/components/AsOf";
import { LinkPending } from "@/components/LinkPending";
import { MoveScale, MoveTrack } from "@/components/viz";
import { FETCHING, FETCHING_SLOWLY, landing, peopleThink } from "@/lib/content";
import { categoryLabel } from "@/lib/copy";
import type { Move } from "@/lib/types";
import { closesOn, GAME_BAND, groupByEvent, MS, type PriceBand, printedChange, shortDateTimeUtc } from "@/lib/viz";

const same = (one: string, other: string) => one.trim().toLowerCase() === other.trim().toLowerCase();

// A row whose own figure was read this much apart from the list's says the
// moment it is measured from, as the page of changes does (Moves.tsx).
const READ_APART_MS = 30 * 60_000;
const WINDOW_MS = { day: MS.DAY, week: 7 * MS.DAY } as const;

/**
 * What people think of one question, as a person would say it: "People now
 * give this a 44% chance. Yesterday it was 16%." The figures are the ones the
 * track under it prints; the first sentence is the news and is set stronger.
 */
function says(move: Move, window: "day" | "week", band: PriceBand, measuredAt: string | null) {
  const printed = printedChange(move.was, move.now, band);
  const own = Date.parse(move.measured_at);
  const list = measuredAt ? Date.parse(measuredAt) : Number.NaN;
  const apart = Number.isFinite(own) && Number.isFinite(list) && Math.abs(own - list) > READ_APART_MS;
  const sentence =
    printed.direction === "flat" && printed.was === printed.now
      ? peopleThink.unchanged(printed.now, window)
      : apart
        ? peopleThink.changedSince(printed.now, printed.was, shortDateTimeUtc(own - WINDOW_MS[window]))
        : peopleThink.changed(printed.now, printed.was, window);
  // "…a 5.1% chance. Yesterday…": a full stop inside a figure is not followed by a space.
  const [now, ...then] = sentence.split(/(?<=\.)\s+/);
  return { now: now ?? sentence, then: then.join(" "), direction: printed.direction };
}

/**
 * What people think will happen: the market news. The questions whose chance
 * changed most, each said as a sentence over its track on the fixed 0-to-100
 * scale, grouped by event, each a link to its own page. It reports and does
 * not advise: one colour whichever way a chance went, the direction in words,
 * nothing to act on but reading more (map 5.3).
 *
 * Two more states: no chance changed much (which is news too), and the
 * changes could not be read. Neither leaves an empty frame: the list's place
 * is taken by one plain sentence, and the words beside it say who "people" are.
 */
export function Moved({
  moved,
  asOf,
  band = GAME_BAND,
  read = true,
  measuredAt = null,
}: {
  moved: { window: "day" | "week"; items: Move[] } | null;
  asOf: string | null;
  /** The site's band: a change's "now" is the price it deals at, held on it. */
  band?: PriceBand;
  /** False when the changes could not be read, which is not "nothing changed". */
  read?: boolean;
  /** When the list's change figures were read (the moves answer's `measured_at`). */
  measuredAt?: string | null;
}) {
  const window = moved?.window ?? "day";
  const groups = moved ? groupByEvent(moved.items) : [];
  // Each row knows its place in the whole list, not only in its event.
  let place = 0;
  const numbered = groups.map((group) => ({
    ...group,
    rows: group.items.map((move) => ({ move, place: place++ })),
  }));

  return (
    <section
      className="section lp-moved"
      id="moved"
      aria-labelledby="moved-h"
      data-state={moved ? "list" : read ? "none" : "unread"}
    >
      <div className="wrap grid grid--top">
        <div className="span-5 lp-moved__head">
          <h2 id="moved-h">{landing.movedTitle(window)}</h2>
          <p className="t-lead">{moved ? landing.movedIntro(window) : peopleThink.who}</p>
          <a className="link" href="/moves">
            {landing.movedAll}
          </a>
          {/* The one time on the page its figures are from: these changes',
              and the hero's, which is drawn from the same answer when it is
              one of them (data.ts, `asMoved`). */}
          {asOf ? <AsOf at={asOf} changing /> : null}
        </div>
        {/* The list as the site shows it, on the page's lit ground: real
            rows, each a link to its question's page. */}
        <div className="span-6 start-7 panel lp-moved__panel">
          <div className="lp-movelist">
            {moved ? (
              <>
                <p className="lp-movelist__head">
                  <span>{landing.movedListHead(window)}</span>
                </p>
                <ul className="lp-moves">
                  {numbered.map((group) => (
                    // Each row carries its place in the whole list, and each event
                    // its first row's, so a short screen lists the first few
                    // (landing.css, what people think).
                    <li key={group.title} className="lp-moves__group" data-place={group.rows[0]?.place ?? 0}>
                      <p className="lp-moves__event">
                        {group.items.length > 1 || !same(group.title, group.items[0]?.question ?? "")
                          ? landing.movedMeta(categoryLabel(group.category), group.title)
                          : categoryLabel(group.category)}
                      </p>
                      <ul>
                        {group.rows.map(({ move, place: at }) => {
                          const said = says(move, window, band, measuredAt);
                          return (
                            <li key={move.slug} className="lp-move" data-place={at}>
                              <Link className="lp-move__q" href={`/questions/${move.slug}`} prefetch={false}>
                                {move.question}
                                <LinkPending label={FETCHING} slowLabel={FETCHING_SLOWLY} ownLine />
                              </Link>
                              <p className="lp-move__says">
                                <strong>{said.now}</strong>
                                {said.then ? <span> {said.then}</span> : null}
                              </p>
                              <MoveTrack was={move.was} now={move.now} held={band} />
                              <p className="lp-move__meta">
                                <span>{peopleThink.likelier[said.direction]}</span>
                                <span>{closesOn(move.closes_at, asOf ?? undefined)}</span>
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
                <div className="lp-movelist__scale" aria-hidden="true">
                  <MoveScale />
                </div>
              </>
            ) : (
              <p className="lp-movelist__empty">{read ? landing.movedNone : landing.movedUnread}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
