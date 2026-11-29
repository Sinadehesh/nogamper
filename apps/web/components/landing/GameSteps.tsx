import { SplitBar } from "@/components/viz";
import { Figure } from "@/components/viz/Figure";
import { home, landing } from "@/lib/content";
import { categoryLabel, t } from "@/lib/copy";
import { getEditorial } from "@/lib/server/editorial";
import type { GameRules, Move } from "@/lib/types";
import { closesOn, pctDigits, pctHeld, pctPair, priceBand } from "@/lib/viz";

import { payoutFor, sides, stakeShown, TWO_ON_A_PHONE } from "./figures";
import { PickPair } from "./PickPair";

/** One question as a panel lists it: its line of context, its words, its chance. */
type Row = { key: string; meta: string; question: string; chance: string };

/**
 * A prediction in three steps (the kit's steps recipe): pick a question,
 * choose yes or no, stake some points. Each card shows that step in the
 * site's own parts, worked through one question: the list with that question
 * picked, the two picks on it, and the slip they make.
 *
 * With live questions to hand it is a real one, the one whose chance is
 * nearest even. Without them (the back end asleep, the first build) the same
 * three parts show a worked example from `home.steps.example`, marked as an
 * example once and put through the same arithmetic, so a panel never holds an
 * error message and never an empty box.
 */
export function GameSteps({
  rules,
  step,
  others,
  asOf,
}: {
  rules: GameRules | null;
  step: Move | null;
  others: Move[];
  asOf: string | null;
}) {
  const words = home.steps;
  // A move's "now" is the price the site deals at, held on its band: printed
  // so that it is never false (data.ts keeps these questions 5 points clear).
  const band = priceBand(rules);
  const context = (move: Move) => `${categoryLabel(move.category)} · ${closesOn(move.closes_at, asOf ?? undefined)}`;

  // A live question is worked through only when the site would price a pick
  // on it (data.ts picks one well inside the band, so it always does).
  const live = step && payoutFor(Number(step.now), rules) !== null ? step : null;
  const example = !live;
  const yes = live ? Number(live.now) : (words.example.questions[0]?.yes ?? 0.5);
  const question = live ? live.question : (words.example.questions[0]?.question ?? "");
  const meta = live ? context(live) : words.example.category;
  const rows: Row[] = live
    ? [live, ...others].map((move) => ({
        key: move.slug,
        meta: context(move),
        question: move.question,
        chance: pctHeld(move.now, band),
      }))
    : words.example.questions.map((item) => ({
        key: item.question,
        meta: words.example.category,
        question: item.question,
        chance: pctPair(item.yes).yes,
      }));

  // The sentence of the second step reads with the figure the card shows,
  // when it is a plain whole percent; otherwise with the guide's 62.
  const whole = Math.round(yes * 100);
  const sentenceChance = pctDigits(yes) === 0 && whole >= 5 && whole <= 95 ? whole : 62;
  const [pickStep, choiceStep, stakeStep] = landing.steps(rules, sentenceChance);
  const choices = sides(yes, rules);
  // What 100 points pay on yes: by the rules, or by the same arithmetic alone.
  const payout = payoutFor(yes, rules) ?? payoutFor(yes, null) ?? stakeShown;
  // What a picture says aloud: in the example state it says so first.
  const say = (label: string) => (example ? words.exampleLabel(label) : label);
  const [listHead, pickHead, slipHead] = words.panels;

  // "a real market" opens the guide to prediction markets, while it exists.
  const intro = landing.gameIntro;
  const introGuide = getEditorial(intro.guide) ? `/articles/${intro.guide}` : null;

  return (
    // Two screens on a phone, where the three steps stack (--hm, layout-v4.md).
    <section
      className="section lp-game"
      id="game"
      aria-labelledby="game-h"
      data-example={example ? "" : undefined}
      style={TWO_ON_A_PHONE}
    >
      <div className="wrap">
        {/* The heading and its line side by side, on the page's split line
            (the kit's chapter head), so the three steps have the screen. */}
        <div className="grid grid--top lp-head">
          <h2 id="game-h" className="span-5">
            {words.title}
          </h2>
          <p className="t-lead span-6 start-7">
            {intro.before}
            {introGuide ? (
              <a className="dp-link" href={introGuide}>
                {intro.link}
              </a>
            ) : (
              intro.link
            )}
            {intro.after}
          </p>
        </div>
        {/* Said once, over the three panels: these figures are made up. */}
        {example ? (
          <p className="lp-example">
            <span className="dp-tag">{words.exampleTag}</span>
            <span>{words.exampleNote}</span>
          </p>
        ) : null}
        <div className="grid lp-steps">
          <article className="card card--row span-4">
            <span className="step-num">1</span>
            <h3>{pickStep?.title}</h3>
            <p>{pickStep?.body}</p>
            <div className="panel">
              <div className="stage stage--fade-b">
                <div className="at-rise fit lp-at-list">
                  <div
                    className="ui lp-frag lp-list"
                    role="img"
                    aria-label={say(
                      landing.stepListLabel(rows.map((row) => ({ question: row.question, chance: row.chance }))),
                    )}
                  >
                    <div className="lp-frag__head" aria-hidden="true">
                      <span>{listHead}</span>
                    </div>
                    {rows.map((row, index) => (
                      <div key={row.key} className="lp-row" data-on={index === 0 ? "" : undefined} aria-hidden="true">
                        <span className="lp-row__cat">{row.meta}</span>
                        <span className="lp-row__q">{row.question}</span>
                        <Figure className="lp-row__chance" text={row.chance} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>

          <article className="card card--row span-4">
            <span className="step-num">2</span>
            <h3>{choiceStep?.title}</h3>
            <p>{choiceStep?.body}</p>
            <div className="panel">
              <div className="stage stage--fade-b">
                <div className="at-corner fit lp-at-picks">
                  <div
                    className="ui lp-frag lp-pickcard"
                    role="img"
                    aria-label={say(
                      landing.stepPickLabel(
                        question,
                        choices[0]?.chance ?? "",
                        choices[1]?.chance ?? "",
                        choices[0]?.pays ?? t.settledAlready,
                        choices[1]?.pays ?? t.settledAlready,
                      ),
                    )}
                  >
                    <span className="lp-pickcard__head" aria-hidden="true">
                      <span>{pickHead}</span>
                      <span className="lp-muted">{meta}</span>
                    </span>
                    <span className="lp-pickcard__q" aria-hidden="true">
                      {question}
                    </span>
                    <SplitBar yes={yes} size="sm" labels={false} />
                    <PickPair choices={choices} chosen="YES" />
                    <span className="lp-pickcard__note" aria-hidden="true">
                      {t.noMargin}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <article className="card card--row span-4">
            <span className="step-num">3</span>
            <h3>{stakeStep?.title}</h3>
            <p>{stakeStep?.body}</p>
            <div className="panel">
              <div className="stage stage--fade-b">
                <div className="at-rise fit lp-at-slip">
                  <div
                    className="ui lp-frag lp-slipcard"
                    role="img"
                    aria-label={say(
                      landing.stepSlipLabel(question, t.yes, choices[0]?.chance ?? "", stakeShown, payout),
                    )}
                  >
                    <div className="lp-slipcard__head" aria-hidden="true">
                      <span>{slipHead}</span>
                      {rules ? <span className="lp-muted">{t.slipLegCount(1, rules.max_legs)}</span> : null}
                    </div>
                    <div className="lp-slipcard__pick" aria-hidden="true">
                      <span className="lp-slipcard__q">{question}</span>
                      <span className="lp-chip" data-side="yes">
                        {t.yes} <Figure text={choices[0]?.chance ?? ""} />
                      </span>
                    </div>
                    <div className="lp-slipcard__stake" aria-hidden="true">
                      <span className="lp-muted">{t.stake}</span>
                      <span className="lp-field">
                        <Figure text={stakeShown} />
                      </span>
                    </div>
                    <div className="lp-slipcard__win" aria-hidden="true">
                      <span className="lp-muted">{t.toWin}</span>
                      <b>
                        <Figure text={landing.windowPoints(payout)} />
                      </b>
                    </div>
                    <span className="lp-slipcard__go" aria-hidden="true">
                      {t.placeForecast(stakeShown)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
