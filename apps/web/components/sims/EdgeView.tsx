import { useId, type Ref } from "react";

import { Figure } from "@/components/viz/Figure";
import { home } from "@/lib/content";
import {
  chanceAhead,
  count,
  expectedLoss,
  houseEdge,
  money,
  moneyExact,
  niceBounds,
  pathData,
  seedOf,
  share,
  simulateEdge,
  type EdgeRun,
} from "@/lib/sims";

import { Again, cx, Figures, Table } from "./parts";

/**
 * The house edge over many bets: a fan of simulated players around the
 * straight line that arithmetic gives, for one of three versions of the
 * same slot. The view holds no state. The server draws it at rest (run 0,
 * the first version); EdgeSim draws it again in the browser with the
 * buttons live.
 */

const brain = home.brain;
const e = brain.sims.edge;

/** Run 0 of this seed is close to the average: 4 of 40 ahead, where arithmetic gives 3.6. */
const SEED = 69;
/** A point of each path every 12 bets: 100 steps across the chart. */
const EVERY = 12;
/** Money gridlines. */
const GRID = 100;
const TICKS = [0, 0.25, 0.5, 0.75, 1];

const EXACT = e.versions.map((returns) => chanceAhead(returns, e.bets));

export type EdgeData = { run: number; runs: EdgeRun[]; min: number; max: number };

/** All three versions on the same luck, and one money scale that holds them all. */
export function edgeData(run: number): EdgeData {
  const seed = seedOf(SEED, run);
  const runs = e.versions.map((returns) =>
    simulateEdge({ returns, bets: e.bets, stake: e.stake, players: e.players, every: EVERY, seed }),
  );
  const { min, max } = niceBounds(Math.min(...runs.map((sim) => sim.low)), Math.max(...runs.map((sim) => sim.high)), 50);
  return { run, runs, min, max };
}

export function EdgeView({
  data,
  version,
  onVersion,
  onAgain,
  picRef,
  motion,
}: {
  data: EdgeData;
  version: number;
  onVersion?: (index: number) => void;
  onAgain?: () => void;
  picRef?: Ref<HTMLDivElement>;
  motion?: "armed" | "seen";
}) {
  const chooseId = useId();
  const returns = e.versions[version] ?? 1;
  const sim = data.runs[version];
  if (!sim) return null;

  const { min, max } = data;
  const height = max - min;
  const width = e.bets / EVERY;
  const loss = expectedLoss(returns, e.bets, e.stake);
  const bets = count(e.bets);
  const stake = money(e.stake);
  const result = e.result(bets, stake, moneyExact(loss));
  const ahead = e.ahead(sim.ahead, e.players, bets);
  const everAhead = e.everAhead(sim.everAhead, e.players);
  const top = (value: number) => `${(((max - value) / height) * 100).toFixed(2)}%`;
  const lines: number[] = [];
  for (let value = Math.ceil(min / GRID) * GRID; value <= max; value += GRID) lines.push(value);

  return (
    <div className="sm-view">
      <div className="sm-main">
        <p className="sm-text">{e.intro}</p>
        {/* At rest the three versions are a list, not a choice: the label keeps its space unseen. */}
        <div className="sm-choose" role={onVersion ? "group" : undefined} aria-labelledby={onVersion ? chooseId : undefined}>
          <p id={chooseId} className={cx("sm-label", !onVersion && "sm-ghost")} aria-hidden={onVersion ? undefined : true}>
            {e.choose}
          </p>
          <div className="sm-seg">
            {e.versions.map((option, index) => {
              // "Pays back" stays on one line; a narrow button breaks before the figure.
              const name = e.version(share(option)).replace(" ", "\u00a0");
              return onVersion ? (
                <button
                  key={option}
                  type="button"
                  className="sm-seg__opt"
                  aria-pressed={index === version}
                  onClick={() => onVersion(index)}
                >
                  {name}
                </button>
              ) : (
                <span key={option} className="sm-seg__opt" data-on={index === version}>
                  {name}
                </span>
              );
            })}
          </div>
        </div>
        <div className="sm-result" aria-live="polite" aria-atomic="true">
          <p className="sm-hero">
            <Figure text={moneyExact(-loss)} />
          </p>
          <p className="sm-lead">{result}</p>
        </div>
      </div>

      <div className="sm-side">
        <p className="sm-sum">
          <code>{e.arithmetic(share(houseEdge(returns)), bets, stake, moneyExact(loss))}</code>
        </p>
        <p className="sm-small">{e.hour(bets, String(e.secondsPerBet))}</p>
      </div>

      <div ref={picRef} className={cx("sm-pic", motion && `is-${motion}`)}>
        <div
          className="sm-edge__plot"
          role="img"
          aria-label={e.alt(e.version(share(returns)), result, ahead, everAhead)}
        >
          <svg className="sm-edge__svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {TICKS.slice(1, -1).map((tick) => (
              <path key={tick} className="sm-edge__grid" d={`M${width * tick} 0V${height}`} />
            ))}
            {lines.map((value) => (
              <path key={value} className={value === 0 ? "sm-edge__zero" : "sm-edge__grid"} d={`M0 ${max - value}H${width}`} />
            ))}
            {e.versions.map((option, index) =>
              index === version ? null : (
                <path
                  key={option}
                  className="sm-edge__other"
                  d={`M0 ${max}L${width} ${max + expectedLoss(option, e.bets, e.stake)}`}
                />
              ),
            )}
          </svg>
          <div key={`${data.run}:${version}`} className="sm-edge__run">
            <svg className="sm-edge__svg sm-draw" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
              {sim.paths.map((path, player) => (
                <path
                  key={player}
                  className={cx("sm-edge__path", (sim.finals[player] ?? 0) > 0 && "is-ahead")}
                  d={pathData(path, max)}
                />
              ))}
            </svg>
            <svg className="sm-edge__svg sm-edge__svg--glow sm-draw" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path className="sm-edge__avg" d={`M0 ${max}L${width} ${max + loss}`} />
            </svg>
            {sim.finals.map((final, player) => (
              <span key={player} className="sm-edge__end sm-pop" data-ahead={final > 0} style={{ top: top(final) }} />
            ))}
            <span className="sm-edge__dot sm-pop" style={{ top: top(-loss) }} />
            {sim.ahead > 0 ? (
              <span className="sm-edge__ahead sm-pop" style={{ top: top(0) }}>
                {e.aheadMark(sim.ahead)}
              </span>
            ) : null}
          </div>
          {lines.map((value) =>
            (max - value) / height < 0.07 ? null : (
              <span key={value} className={cx("sm-edge__tick", value === 0 && "sm-edge__tick--start")} style={{ top: top(value) }}>
                {value === 0 ? (
                  // A wide plot names the line where it starts; a narrow one prints the
                  // figure and leaves the name to the legend.
                  <>
                    <span className="sm-wide">{e.legend.start}</span>
                    <span className="sm-narrow">{money(0)}</span>
                  </>
                ) : (
                  `${value > 0 ? "+" : ""}${money(value)}`
                )}
              </span>
            ),
          )}
        </div>
        <div className="sm-edge__x" aria-hidden="true">
          {TICKS.map((tick) => (
            <span key={tick} style={{ left: `${tick * 100}%` }}>
              {tick === 1 ? e.axisBets(bets) : count(e.bets * tick)}
            </span>
          ))}
        </div>
        <div className="sm-under">
          <ul className="sm-legend">
            <li className="sm-key sm-key--avg">{e.legend.expected}</li>
            <li className="sm-key sm-key--path">{e.legend.paths}</li>
            <li className="sm-key sm-key--other">{e.legend.others}</li>
            <li className="sm-key sm-key--start sm-narrow">{e.legend.start}</li>
          </ul>
          <Again onClick={onAgain} />
        </div>
      </div>

      <div className="sm-more">
        <p className="sm-text" aria-live="polite">
          {ahead} {everAhead} {e.hook}
        </p>
        <p className="sm-small">{e.model(stake)}</p>
        <Figures>
          <Table
            caption={brain.figuresCaption(e.title)}
            head={[e.table.version, ...e.versions.map((option) => e.version(share(option)))]}
            rows={[
              [e.table.edge, ...e.versions.map((option) => share(houseEdge(option)))],
              [
                e.table.average(bets, stake),
                ...e.versions.map((option) => moneyExact(-expectedLoss(option, e.bets, e.stake))),
              ],
              [e.table.everAhead(e.players), ...data.runs.map((each) => String(each.everAhead))],
              [e.table.ahead(e.players, bets), ...data.runs.map((each) => String(each.ahead))],
              [e.table.exact(bets), ...EXACT.map((chance) => share(chance))],
            ]}
          />
        </Figures>
      </div>
    </div>
  );
}
