import "./viz.css";
import "./figures.css";

import { viz } from "@/lib/copy";

import { Figure } from "./Figure";
import type { BarSource } from "./BarCompare";
import { cx } from "./style";

type BigNumberProps = {
  /** The figure as printed: "1.2%", "80", "$700". */
  figure: string;
  /** "million", "billion": set smaller beside the figure. */
  unit?: string;
  /** The word the source puts before the number: "About", "Around". */
  qualifier?: string;
  /** What it counts, as a sentence that finishes the figure. */
  what: string;
  /** Who was counted. */
  who?: string;
  /** The year or period. */
  when?: string;
  source: BarSource;
  className?: string;
};

/**
 * One number, large, with what it counts, who was counted, when, and where it
 * comes from, so that it is never a bare figure.
 */
export function BigNumber({ figure, unit, qualifier, what, who, when, source, className }: BigNumberProps) {
  return (
    <figure className={cx("viz-big", className)}>
      <p className="viz-big__fig">
        {qualifier ? <span className="viz-big__q">{qualifier}</span> : null}
        <Figure text={figure} />
        {unit ? <span className="viz-big__unit">{unit}</span> : null}
      </p>
      <figcaption className="viz-big__what">{what}</figcaption>
      {who || when ? (
        <dl className="viz-big__facts">
          {who ? (
            <div>
              <dt>{viz.bigWho}</dt>
              <dd>{who}</dd>
            </div>
          ) : null}
          {when ? (
            <div>
              <dt>{viz.bigWhen}</dt>
              <dd>{when}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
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
    </figure>
  );
}
