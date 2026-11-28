import type { ReactNode } from "react";

import { home } from "@/lib/content";

import "./sims.css";

/**
 * The frame every explainer shares: a plate with a kicker that says what
 * kind of evidence it is, a title that states the finding, the picture, and
 * the source underneath. Plain markup with no state, so the server draws it
 * and the browser needs no code for it.
 */

const brain = home.brain;

export type Source = { label: string; href: string };
export type Level = 2 | 3 | 4;

export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

export function Plate({
  index,
  id,
  level,
  layout,
  kicker,
  title,
  what,
  sources,
  children,
}: {
  index: number;
  id: string;
  level: Level;
  /** "split": words beside the picture. "wide": the picture across the plate. */
  layout: "split" | "wide";
  kicker: string;
  title: string;
  what: string;
  sources: Source[];
  children: ReactNode;
}) {
  const Heading = `h${level}` as "h2" | "h3" | "h4";
  return (
    <li className={cx("sm-plate", `sm-plate--${layout}`)}>
      <article aria-labelledby={id}>
        <header className="sm-head">
          <p className="sm-kicker">
            <span className="sm-kicker__n" aria-hidden="true">
              {String(index).padStart(2, "0")}
            </span>
            {kicker}
          </p>
          <Heading id={id} className="sm-title">
            {title}
          </Heading>
          <p className="sm-what">{what}</p>
        </header>
        {children}
        <footer className="sm-foot">
          <ul className="sm-sources">
            {sources.map((source) => (
              <li key={source.href}>
                <a className="sm-link" href={source.href} rel="noopener noreferrer">
                  {brain.source(source.label)}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </article>
    </li>
  );
}

/** "Show the figures": every picture's numbers as a table, closed until asked for. */
export function Figures({ children }: { children: ReactNode }) {
  return (
    <details className="sm-figures">
      <summary>{brain.figuresOpen}</summary>
      <div className="sm-figures__body">{children}</div>
    </details>
  );
}

/** A table of text: the first row names the columns, the first cell of each row names the row. */
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="sm-tablewrap" tabIndex={0} role="group" aria-label={caption}>
      <table className="sm-table">
        <caption className="sm-sr">{caption}</caption>
        <thead>
          <tr>
            {head.map((cell, column) => (
              <th key={column} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, line) => (
            <tr key={line}>
              {row.map((cell, column) =>
                column === 0 ? (
                  <th key={column} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={column}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The button that draws a simulation again with the next seed. At rest (no
 * `onClick`: the server's picture, or a page without JavaScript) it is not a
 * button at all, only its own space kept, so nothing moves when it arrives.
 */
export function Again({ onClick }: { onClick?: () => void }) {
  const body = (
    <>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        <path
          d="M13.2 8a5.2 5.2 0 1 1-1.6-3.75M13.4 2.4v2.9h-2.9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {brain.again}
    </>
  );
  return onClick ? (
    <button type="button" className="sm-btn" onClick={onClick}>
      {body}
    </button>
  ) : (
    <span className="sm-btn sm-ghost" aria-hidden="true">
      {body}
    </span>
  );
}

/** A direction and nothing more: up for more, down for less. It has no scale. */
export function Arrow({ up }: { up: boolean }) {
  return (
    <svg className="sm-arrow" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path
        d={up ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
