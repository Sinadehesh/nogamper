import type { CSSProperties, Ref } from "react";

import { Figure } from "@/components/viz/Figure";
import { home } from "@/lib/content";
import { allLose, count, dryRuns, oneIn, rng, seedOf, share, tape } from "@/lib/sims";

import { Again, cx, Figures, Table } from "./parts";

/**
 * Rare wins at random: the two groups of the cited experiment as two rows
 * of gambles, each followed by the experiment's 50 gambles with no win. The
 * rows are simulated to the design (the paper prints no row of its own);
 * the finding beside them is the paper's, and the chance of a losing run is
 * plain arithmetic.
 */

const brain = home.brain;
const r = brain.sims.random;

/** Run 0 of this seed is the average row: 35 and 15 wins in 50, as 70% and 30% give. */
const SEED = 178;

type Group = {
  rate: number;
  /** The simulated gambles, then the gambles with no win. */
  cells: { win: boolean; dry: boolean }[];
  wins: number;
  /** Losing runs of the length looked for, before the wins stop. */
  runs: number;
};

export type RandomData = { run: number; groups: Group[] };

export function randomData(run: number): RandomData {
  const next = rng(seedOf(SEED, run));
  const groups = r.rates.map((rate) => {
    const before = tape(rate, r.before, next);
    const all = [...before, ...Array.from({ length: r.after }, () => false)];
    const dry = all.map(() => false);
    for (const stretch of dryRuns(all, r.run)) {
      for (let index = stretch.start; index < stretch.start + stretch.length; index++) dry[index] = true;
    }
    return {
      rate,
      cells: all.map((win, index) => ({ win, dry: dry[index] === true })),
      wins: before.filter(Boolean).length,
      runs: dryRuns(before, r.run).length,
    };
  });
  return { run, groups };
}

/** 0.7 → "0.7": the chance one gamble loses, as the arithmetic line writes it. */
const decimal = (value: number) => String(Math.round(value * 100) / 100);

export function RandomView({
  data,
  onAgain,
  picRef,
  motion,
}: {
  data: RandomData;
  onAgain?: () => void;
  picRef?: Ref<HTMLDivElement>;
  motion?: "armed" | "seen";
}) {
  const run = String(r.run);
  const before = count(r.before);
  const after = count(r.after);
  const [high, low] = r.rates;
  const figures = data.groups.map((group, index) => {
    const lose = 1 - group.rate;
    const chance = allLose(group.rate, r.run);
    return {
      ...group,
      name: r.paidOn(share(group.rate, 0)),
      lose,
      chance: share(chance, 0),
      times: count(oneIn(chance)),
      measured: index === 0 ? r.measured.high : r.measured.low,
    };
  });

  return (
    <div className="sm-view">
      <div className="sm-main">
        <p className="sm-text">{r.intro(count(r.people), share(high ?? 0, 0), share(low ?? 0, 0), after)}</p>
        <p className="sm-lead">{r.finding(share(low ?? 0, 0), after)}</p>
        <p className="sm-text">{r.reason}</p>
      </div>

      <div ref={picRef} className={cx("sm-pic", "sm-rnd", motion && `is-${motion}`)}>
        {figures.map((group) => (
          <div key={group.rate} className="sm-rnd__group">
            <div className="sm-rnd__top">
              <p className="sm-rnd__name">{group.name}</p>
              <div className="sm-rnd__stat">
                <p className="sm-stat">
                  <Figure text={r.oneIn(group.times)} />
                </p>
                <p className="sm-small">{r.runChance(run)}</p>
                <p className="sm-sum">
                  <code>{r.arithmetic(decimal(group.lose), r.run, group.chance)}</code>
                </p>
              </div>
            </div>
            <p className="sm-sr" aria-live="polite">{r.alt(group.name, count(group.wins), before, group.runs, run, after)}</p>
            <div key={data.run} className="sm-rnd__tape">
              <div className="sm-rnd__zone">
                <p className="sm-rnd__label">{r.zones.before(before)}</p>
                <div className="sm-rnd__cells" aria-hidden="true">
                  {group.cells.slice(0, r.before).map((cell, index) => (
                    <span
                      key={index}
                      className={cx("sm-tick", cell.win && "sm-tick--win", cell.dry && "sm-tick--dry")}
                      style={{ "--i": index } as CSSProperties}
                    />
                  ))}
                </div>
              </div>
              <div className="sm-rnd__zone sm-rnd__zone--after">
                <p className="sm-rnd__label">{r.zones.after(after)}</p>
                <div className="sm-rnd__cells" aria-hidden="true">
                  {group.cells.slice(r.before).map((cell, index) => (
                    <span
                      key={index}
                      className={cx("sm-tick", cell.dry && "sm-tick--dry")}
                      style={{ "--i": r.before + index } as CSSProperties}
                    />
                  ))}
                </div>
                <p className="sm-rnd__found">
                  <span className="sm-rnd__found-k">{r.measured.label}</span>
                  {group.measured}
                </p>
              </div>
            </div>
          </div>
        ))}
        <div className="sm-under">
          <ul className="sm-legend">
            <li className="sm-key sm-key--win">{r.legend.win}</li>
            <li className="sm-key sm-key--loss">{r.legend.loss}</li>
            <li className="sm-key sm-key--run">{r.legend.run(run)}</li>
          </ul>
          <Again onClick={onAgain} />
        </div>
      </div>

      <div className="sm-more">
        <p className="sm-small">{r.simulated}</p>
        <p className="sm-text">{r.debate}</p>
        <Figures>
          <Table
            caption={brain.figuresCaption(r.title)}
            head={[r.table.group, ...figures.map((group) => group.name)]}
            rows={[
              [r.table.lose, ...figures.map((group) => share(group.lose, 0))],
              [r.table.run(run), ...figures.map((group) => group.chance)],
              [r.table.oneIn, ...figures.map((group) => group.times)],
              [r.table.runs(run, before), ...figures.map((group) => String(group.runs))],
              [r.table.measured, ...figures.map((group) => group.measured)],
            ]}
          />
        </Figures>
      </div>
    </div>
  );
}
