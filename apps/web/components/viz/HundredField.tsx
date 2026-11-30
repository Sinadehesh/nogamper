import "./viz.css";
import "./figures.css";

import { viz } from "@/lib/copy";

import { Figure } from "./Figure";
import type { BarSource } from "./BarCompare";
import { cx } from "./style";

type HundredFieldProps = {
  /** The finding in words: "About 1 in 5 online casino players has a gambling problem". */
  title: string;
  /** How many of every hundred, as a number (rounded here to a whole person). */
  count: number;
  /** What the count counts, ending the sentence "N in every 100 ...". */
  what: string;
  /** Who was counted and when, one line. */
  who?: string;
  source?: BarSource;
  className?: string;
};

/**
 * "So many in a hundred": a ten by ten field of dots, the first N lit, filled
 * row by row from the top left. Each dot is one person in a hundred, so a share
 * is something you can count. The picture is hidden from a screen reader,
 * which hears the sentence.
 */
export function HundredField({ title, count, what, who, source, className }: HundredFieldProps) {
  const lit = Math.max(0, Math.min(100, Math.round(count)));
  const sentence = viz.hundredSr(lit, what);
  return (
    <figure className={cx("viz-hundred", className)}>
      <figcaption className="viz-hundred__title">{title}</figcaption>
      <div className="viz-hundred__body">
        <svg className="viz-hundred__field" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          {Array.from({ length: 100 }, (_, index) => (
            <circle
              key={index}
              className="viz-hundred__dot"
              data-on={index < lit ? "" : undefined}
              cx={5 + (index % 10) * 10}
              cy={5 + Math.floor(index / 10) * 10}
              r={3.6}
            />
          ))}
        </svg>
        <div className="viz-hundred__says">
          <p className="viz-hundred__count">
            <Figure text={viz.hundredIn(lit)} />
          </p>
          <p className="viz-hundred__what">
            <span className="viz-sr">{sentence} </span>
            <span aria-hidden="true">{what}</span>
          </p>
        </div>
      </div>
      {who ? <p className="viz-src">{who}</p> : null}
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
