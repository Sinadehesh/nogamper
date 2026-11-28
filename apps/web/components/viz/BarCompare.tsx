import "./viz.css";
import "./figures.css";

import { viz } from "@/lib/copy";
import { barLength, barScale, barTick, type BarKind } from "@/lib/viz";

import { cx } from "./style";

export type BarSource = { label: string; href?: string };

type BarCompareProps = {
  /** The finding, in words: "Five percent of players lose most of the money". */
  title: string;
  /** What the bars measure and in what unit: "Share of users with problematic gambling". */
  unit: string;
  /** Two to six bars; each label says what the bar is. */
  items: { label: string; value: number; printed: string }[];
  /** A share runs on a fixed 0 to 100; a multiple or a count runs to a round number. */
  kind: BarKind;
  /** Where the figures come from. A link when it has an address. */
  source?: BarSource;
  className?: string;
};

/**
 * A handful of figures compared as bars: from zero, one colour, each bar
 * named and valued where it sits (no legend), the unit above and on the axis,
 * the source below. The list of labels and values is the text equivalent: a
 * screen reader hears "Online casino games or slots, 15.8%" for each row, and
 * the drawn bars and the axis are hidden from it.
 */
export function BarCompare({ title, unit, items, kind, source, className }: BarCompareProps) {
  const rows = items.slice(0, 6);
  const { max, ticks } = barScale(
    rows.map((row) => row.value),
    kind,
  );

  return (
    <figure className={cx("viz-bars", className)}>
      <figcaption>
        <p className="viz-bars__title">{title}</p>
        <p className="viz-bars__unit">{unit}</p>
      </figcaption>
      <ul className="viz-bars__list" role="list">
        {rows.map((row) => (
          <li key={row.label} className="viz-bars__row">
            <span className="viz-bars__label">{row.label}</span>
            <span className="viz-bars__line">
              <span className="viz-bars__plot">
                <span className="viz-bars__fill" style={{ width: `${barLength(row.value, max)}%` }}>
                  <span className="viz-bars__value">{row.printed}</span>
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="viz-bars__axis" aria-hidden="true">
        <span />
        <div className="viz-bars__ticks">
          {ticks.map((tick) => (
            <span key={tick}>{barTick(tick, kind)}</span>
          ))}
        </div>
      </div>
      {source ? (
        <p className="viz-src">
          {viz.barsSource}:{" "}
          {source.href ? (
            <a href={source.href} rel="noopener noreferrer">
              {source.label}
            </a>
          ) : (
            source.label
          )}
        </p>
      ) : null}
    </figure>
  );
}
