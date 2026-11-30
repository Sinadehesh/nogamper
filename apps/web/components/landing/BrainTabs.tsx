"use client";

import { type KeyboardEvent, useRef, useState } from "react";

/** One explainer to choose: its name in the page, what its button says, and what kind of thing it is. */
export type BrainTab = { name: string; label: string; kind: string };

/**
 * The buttons that choose an explainer: a tab list in the usual pattern (one
 * tab in the tab order, the arrow keys, Home and End move between them, and
 * moving chooses). It keeps only which one is chosen, on the buttons
 * themselves (`aria-selected`); the stylesheet shows the plate that goes with
 * it (landing.css, the brain on gambling), so the plates stay the server's
 * own markup and a phone can show all three.
 *
 * Until this has loaded the first explainer shows and the buttons do nothing;
 * without scripts the page shows all three and leaves the buttons out.
 */
export function BrainTabs({ tabs, label }: { tabs: BrainTab[]; label: string }) {
  const [chosen, setChosen] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    let next: number;
    if (step) next = (index + step + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setChosen(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="lp-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => (
        <button
          key={tab.name}
          ref={(element) => {
            buttons.current[index] = element;
          }}
          type="button"
          role="tab"
          className="lp-tab"
          id={`brain-tab-${tab.name}`}
          data-sim={tab.name}
          aria-controls={`brain-panel-${tab.name}`}
          aria-selected={index === chosen}
          tabIndex={index === chosen ? 0 : -1}
          onClick={() => setChosen(index)}
          onKeyDown={(event) => onKeyDown(event, index)}
        >
          <span className="lp-tab__n" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="lp-tab__words">
            <span className="lp-tab__label">{tab.label}</span>
            <span className="lp-tab__kind">{tab.kind}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
