/**
 * The arithmetic behind "The brain on gambling" (components/sims).
 *
 * Pure functions: no React, no DOM and no words (those are in
 * lib/content.ts, under home.brain). Every random draw comes from a seeded
 * generator, so the server and the browser draw the same picture and the
 * same press always gives the same result. Nothing here is a game: the
 * functions return figures to be drawn, and take no input from a player.
 */

// ---------------------------------------------------------------------------
// A seeded generator
// ---------------------------------------------------------------------------

/** mulberry32: uniform in [0, 1), the same sequence for the same seed everywhere. */
export function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The seed of the nth run of a picture: run 0 is the one the server draws. */
export function seedOf(base: number, run: number): number {
  return (base + Math.imul(run, 0x9e3779b1)) >>> 0;
}

// ---------------------------------------------------------------------------
// The house edge over many bets
// ---------------------------------------------------------------------------

export type EdgeSetup = {
  /** The share of stakes the game pays back, on average (0.962 for 96.2%). */
  returns: number;
  bets: number;
  /** One bet, in whole units of money. */
  stake: number;
  players: number;
  /** A point of each path is kept every this many bets. */
  every: number;
  seed: number;
};

export type EdgeRun = {
  /** One row per player: the change in money after 0, every, 2 × every … bets. */
  paths: number[][];
  /** Each player's change after the last bet. */
  finals: number[];
  /** Players above where they started after the last bet. */
  ahead: number;
  /** Players who were above where they started after at least one bet. */
  everAhead: number;
  /** The lowest and highest change any player reached, at any bet. */
  low: number;
  high: number;
};

/** The house's share of every stake: 1 minus what the game pays back. */
export function houseEdge(returns: number): number {
  return Math.round((1 - returns) * 1e6) / 1e6;
}

/** What the average player has lost after `bets` bets: edge × bets × stake. */
export function expectedLoss(returns: number, bets: number, stake: number): number {
  return Math.round(houseEdge(returns) * bets * stake * 100) / 100;
}

/**
 * The simplest bet with a given return: win the stake or lose it, the chance
 * of winning set so the game pays back `returns` on average (2 × chance).
 */
export function winChance(returns: number): number {
  return returns / 2;
}

/**
 * Simulated players making the same even-money bet again and again. Every
 * setup with the same seed uses the same random numbers, so two versions of
 * a game are compared on the same luck.
 */
export function simulateEdge(setup: EdgeSetup): EdgeRun {
  const { returns, bets, stake, players, every, seed } = setup;
  const next = rng(seed);
  const chance = winChance(returns);
  const paths: number[][] = [];
  const finals: number[] = [];
  let ahead = 0;
  let everAhead = 0;
  let low = 0;
  let high = 0;
  for (let player = 0; player < players; player++) {
    const path: number[] = [0];
    let change = 0;
    let wasAhead = false;
    for (let bet = 1; bet <= bets; bet++) {
      change += next() < chance ? stake : -stake;
      if (change > 0) wasAhead = true;
      if (change < low) low = change;
      if (change > high) high = change;
      if (bet % every === 0 || bet === bets) path.push(change);
    }
    paths.push(path);
    finals.push(change);
    if (change > 0) ahead += 1;
    if (wasAhead) everAhead += 1;
  }
  return { paths, finals, ahead, everAhead, low, high };
}

/**
 * The exact chance of being ahead after `bets` even-money bets: the chance
 * of winning more than half of them (a binomial tail, summed in logarithms).
 */
export function chanceAhead(returns: number, bets: number): number {
  const chance = winChance(returns);
  const step = Math.log(chance / (1 - chance));
  const need = Math.floor(bets / 2) + 1;
  let logTerm = bets * Math.log(1 - chance);
  let total = 0;
  for (let wins = 0; wins <= bets; wins++) {
    if (wins >= need) total += Math.exp(logTerm);
    logTerm += Math.log((bets - wins) / (wins + 1)) + step;
  }
  return total;
}

/** Bounds for a chart of money: the data's own, widened to whole steps. */
export function niceBounds(low: number, high: number, step: number): { min: number; max: number } {
  return { min: Math.floor(low / step) * step, max: Math.ceil(high / step) * step };
}

/**
 * A path as SVG path data in the chart's own units: x counts kept points,
 * y is `top` minus the change, so a loss runs down the page.
 */
export function pathData(path: number[], top: number): string {
  let previous = path[0] ?? 0;
  let data = `M0 ${top - previous}`;
  for (let index = 1; index < path.length; index++) {
    const value = path[index] ?? previous;
    const fall = previous - value;
    data += index === 1 ? `l1 ${fall}` : ` 1 ${fall}`;
    previous = value;
  }
  return data;
}

// ---------------------------------------------------------------------------
// A field of spins: wins, near misses and clear misses in given counts
// ---------------------------------------------------------------------------

export type SpinKind = "win" | "nearMiss" | "miss";

export type Spin = {
  kind: SpinKind;
  /** Steps from the line where the symbol stopped: 0 a win, 1 a near miss, 2 or 3 a clear miss. */
  steps: 0 | 1 | 2 | 3;
  /** Above the line (-1) or below it (1); 0 on the line. */
  side: -1 | 0 | 1;
};

/** The spins in a seeded order, the counts exactly as given. */
export function spinField(counts: Record<SpinKind, number>, seed: number): Spin[] {
  const next = rng(seed);
  const spins: Spin[] = [];
  for (let index = 0; index < counts.win; index++) spins.push({ kind: "win", steps: 0, side: 0 });
  for (let index = 0; index < counts.nearMiss; index++) {
    spins.push({ kind: "nearMiss", steps: 1, side: index % 2 === 0 ? -1 : 1 });
  }
  for (let index = 0; index < counts.miss; index++) {
    spins.push({ kind: "miss", steps: index % 3 === 2 ? 3 : 2, side: index % 2 === 0 ? -1 : 1 });
  }
  for (let index = spins.length - 1; index > 0; index--) {
    const other = Math.floor(next() * (index + 1));
    const held = spins[index] as Spin;
    spins[index] = spins[other] as Spin;
    spins[other] = held;
  }
  return spins;
}

// ---------------------------------------------------------------------------
// Wins at random, then no wins at all
// ---------------------------------------------------------------------------

/** `length` gambles, each paying with the same chance: true is a win. */
export function tape(rate: number, length: number, next: () => number): boolean[] {
  const wins: boolean[] = [];
  for (let index = 0; index < length; index++) wins.push(next() < rate);
  return wins;
}

/** Every stretch of at least `atLeast` gambles in a row with no win. */
export function dryRuns(wins: boolean[], atLeast: number): { start: number; length: number }[] {
  const runs: { start: number; length: number }[] = [];
  let start = -1;
  for (let index = 0; index <= wins.length; index++) {
    const dry = index < wins.length && wins[index] === false;
    if (dry && start < 0) start = index;
    if (!dry && start >= 0) {
      if (index - start >= atLeast) runs.push({ start, length: index - start });
      start = -1;
    }
  }
  return runs;
}

/** The longest stretch of gambles in a row with no win. */
export function longestDry(wins: boolean[]): number {
  return dryRuns(wins, 1).reduce((longest, run) => Math.max(longest, run.length), 0);
}

/** The chance that `inARow` gambles all lose, when each pays with chance `rate`. */
export function allLose(rate: number, inARow: number): number {
  return Math.pow(1 - rate, inARow);
}

/** "1 time in N" for a chance: the nearest whole N. */
export function oneIn(chance: number): number {
  return Math.round(1 / chance);
}

// ---------------------------------------------------------------------------
// Figures as text (symbols and digits only; the words are in lib/content.ts)
// ---------------------------------------------------------------------------

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1200 → "1,200". */
export function count(value: number): string {
  return whole.format(value);
}

/** Money with a sign for a loss, cents only when there are any: "$1", "$45.60", "−$180". */
export function money(amount: number, symbol = "$"): string {
  const size = Math.abs(amount);
  const text = Number.isInteger(size) ? whole.format(size) : cents.format(size);
  return `${amount < 0 ? "−" : ""}${symbol}${text}`;
}

/** Money always to the cent: "$45.60", "−$90.00". */
export function moneyExact(amount: number, symbol = "$"): string {
  return `${amount < 0 ? "−" : ""}${symbol}${cents.format(Math.abs(amount))}`;
}

/**
 * A share as a percentage, to `places` decimals with no trailing zeros:
 * 0.962 → "96.2%", 0.85 → "85%". Under 1% it keeps two decimals
 * (0.00243 → "0.24%"), and a share too small to print is "<0.1%".
 */
export function share(value: number, places = 1): string {
  const percent = value * 100;
  if (percent > 0 && percent < 0.05) return "<0.1%";
  const digits = percent > 0 && percent < 1 ? 2 : places;
  const text = percent.toFixed(digits);
  return `${digits > 0 ? text.replace(/\.?0+$/, "") : text}%`;
}
