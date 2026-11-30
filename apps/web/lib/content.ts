import { APP_NAME } from "@/lib/copy";
import { duration, percent } from "@/lib/format";
import type { GameRules } from "@/lib/types";

/**
 * The prose pages: the landing page, the help page, and the page that
 * explains how the thing works.
 *
 * Kept as data rather than written into JSX so it can be read top to bottom
 * as writing, which is how it should be reviewed, and so the pages that
 * render it stay a few dozen lines of layout.
 *
 * Wherever a sentence states a number the game runs on, it takes the live
 * rules as an argument. The API publishes them at /v1/rules, so the page that
 * says "everyone starts with 1,000" is reading the same setting that pays it.
 * `rules` is null when the API could not be reached; each sentence then says
 * the same thing without the figure rather than guessing at one.
 */

type Rules = GameRules | null;

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

function oddsCeiling(rules: GameRules): string {
  return Number(rules.max_combined_odds).toLocaleString("en-US");
}

/**
 * Whether points are on sale right now.
 *
 * The site can run with the shop open or closed, and every sentence about
 * money has to be true in both. So the pages ask, rather than assume, and
 * when the API cannot be reached they say the shop is closed, because a page
 * should never advertise something it cannot see.
 */
function selling(rules: Rules): rules is GameRules {
  return rules?.shop?.open === true;
}

/** "$2" or "$2.50": whole amounts lose their decimals. */
export function price(cents: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

function httpsOnly(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  return trimmed.startsWith("https://") ? trimmed : "";
}

/**
 * Where the donation button goes, a Stripe payment link normally. Empty means
 * donations are not open and no button is shown. Anything that is not an
 * https address is treated as empty rather than rendered as a link.
 */
export const DONATE_URL = httpsOnly(process.env.DONATE_URL);

/**
 * The name Stripe's page gives for whoever receives a donation, when that is
 * not this site's own name. The Support page says it, so that nobody presses
 * Donate here and then wonders who they are about to pay there.
 */
export const DONATE_PAYEE = (process.env.DONATE_PAYEE ?? "").trim();

/**
 * The donation, said the same way everywhere it is offered (the support page,
 * the ask on the front page, at the end of a guide and after a prediction):
 * the button's words, and one plain sentence on what it pays for.
 */
export const DONATE_LABEL = "Buy me a coffee";
export const DONATE_PAYS =
  `It helps me pay for what ${APP_NAME} costs to run, so it can stay free and carry no adverts.`;

export const REPOSITORY_URL =
  process.env.NEXT_PUBLIC_REPOSITORY_URL ?? "https://github.com/Sinadehesh/nogamper";

/** Shown on the about page when set. Nobody's name is published by default. */
export const AUTHOR_NAME = process.env.NEXT_PUBLIC_AUTHOR_NAME ?? "";
export const AUTHOR_URL = process.env.NEXT_PUBLIC_AUTHOR_URL ?? "";

// ---------------------------------------------------------------------------
// Landing
// ---------------------------------------------------------------------------

/** A count of picks in a sentence, in words up to ten: "a five-pick bet". */
function countWord(count: number): string {
  const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  return words[count] ?? String(count);
}

/**
 * A break's length in the game's own words ("24 hours", "3 days", "1 week",
 * "30 days"): the label its break buttons carry (lib/format.ts, duration).
 */
export function breakLength(hours: number): string {
  return duration(hours);
}

/**
 * True only when the rules say, in so many words, that no points are on sale.
 * "No money goes in" is only ever printed then: with the shop open, or with
 * no rules to read, the page says the part that is true either way.
 */
function shopShut(rules: Rules): boolean {
  return rules?.shop?.open === false;
}

/**
 * "An 84% chance", "a 62% chance": the article a figure is read with, from
 * its whole part ("8.5%" is read "eight point five").
 */
function articleFor(figure: number | string): "A" | "An" {
  const text = String(figure).replace(/,/g, "");
  if (/^[a-z]/i.test(text)) return /^[aeiou]/i.test(text) ? "An" : "A";
  const whole = text.match(/^\d+/)?.[0] ?? "";
  return /^(8|11|18|8\d|8\d\d)$/.test(whole) ? "An" : "A";
}

/** When a daily limit that has been raised or removed takes effect. */
function loosensAfter(rules: Rules): string {
  if (!rules) return "only after a wait";
  const hours = rules.limit_loosen_delay_hours;
  return hours === 24 ? "a day later" : `${duration(hours)} later`;
}

/**
 * The front page (app/page.tsx and components/landing). Every figure in it
 * is read from the live rules or the live questions; with neither to hand,
 * each sentence has a version without the figure that is still true.
 */
export const landing = {
  // The owner's line is the site's title and the front page's h1. The
  // description keeps "prediction market" for search.
  metaTitle: `${APP_NAME}: we love predicting, we hate gambling`,
  metaDescription:
    "We love predicting. We hate gambling. Predict real questions at live prediction market " +
    "odds, with free points instead of money. Nothing can be cashed out.",

  // The share picture's small line over the headline (app/opengraph-image.tsx).
  eyebrow: "Real questions, free points, nothing to cash out",
  headline: "We love predicting. We hate gambling.",
  // What the site is, in one sentence. The hero then asks home.heroQuestion
  // above the main button.
  lede: (rules: Rules) =>
    rules
      ? `Predict real questions from the news with ${rules.signup_bonus.display} free points ` +
        "that can never be cashed out."
      : "Predict real questions from the news with free points that can never be cashed out.",
  heroSecondary: "See what people think",
  heroNote: "No sign-up needed.",

  // The main action, for any page that prints it under its own headline.
  ctaGuest: "Make a prediction",
  ctaContinue: "Make a prediction",
  ctaSignUp: "Create an account",

  // The hero's picture: one open question as the game shows it. Its words
  // are the game's own; these say what the picture is to a screen reader.
  windowLabel: (question: string, yes: string, no: string) =>
    `One question as ${APP_NAME} shows it, "${question}": ${articleFor(yes).toLowerCase()} ${yes} chance of yes and ${no} of ` +
    "no, its chance over the past week, and the two picks, yes and no.",
  windowEmpty:
    "The live questions could not be read just now. Reload in a minute and they should be back.",
  windowPoints: (amount: string) => `${amount} points`,
  slipPick: (side: string, chance: string) => `${side} at ${chance}`,
  slipPays: (payout: string) => `pays ${payout} if right`,
  slipLabel: (side: string, chance: string, stake: string, payout: string) =>
    `A slip: ${side.toLowerCase()} at ${chance}, a stake of ${stake} points, and ${payout} ` +
    "points back if it is right.",

  // A prediction, in three steps.
  gameTitle: "A prediction in three steps",
  // "a real market" opens the guide to what a prediction market is.
  gameIntro: {
    before: "Each question shows the chance ",
    link: "a real market",
    after:
      " gives it, read from Polymarket. Pick the side you think is right, and see what it " +
      "pays before you confirm.",
    guide: "what-is-a-prediction-market",
  },
  steps: (rules: Rules, chance: number) => [
    {
      title: "Pick a question",
      body: "Elections, crypto prices and the economy. Each one settles when the real answer is in.",
    },
    {
      title: "Choose yes or no",
      body: `${articleFor(chance)} ${chance}% chance means the market expects yes about ${chance} times in 100.`,
    },
    {
      title: "Stake some points",
      body: rules
        ? `From ${rules.min_stake.display} to ${rules.max_stake.display} points, with up to ` +
          `${rules.max_legs} questions on one slip.`
        : "A stake within the limits, and more than one question on a slip if you like.",
    },
  ],
  stepListLabel: (rows: { question: string; chance: string }[]) =>
    `Questions as ${APP_NAME} lists them, the first one picked: ${rows
      .map((row) => `${row.question} ${row.chance}`)
      .join("; ")}.`,
  stepPickLabel: (question: string, yes: string, no: string, yesPays: string, noPays: string) =>
    `The two picks on "${question}": yes at ${yes}, which pays ${yesPays}, and no at ${no}, ` +
    `which pays ${noPays}. Yes is chosen.`,
  stepSlipLabel: (question: string, side: string, chance: string, stake: string, payout: string) =>
    `A slip with one pick, ${side.toLowerCase()} at ${chance} on "${question}", a stake of ` +
    `${stake} points, and ${payout} points back if it is right.`,

  // What keeps the gambling out.
  keepsTitle: "What keeps the gambling out",
  keepsIntro: (rules: Rules) =>
    (shopShut(rules)
      ? "No money goes in or comes out, "
      : "Points never come out as money, ") +
    "nothing is taken from a pick, and the limits you set hold.",
  keepsRules: "Read the rules",
  keeps: (rules: Rules) => ({
    points: {
      title: rules
        ? `Starts everyone at ${rules.signup_bonus.display} points`
        : "Starts everyone with the same points",
      body:
        (rules
          ? `A free top-up of ${rules.daily_topup.display} arrives every day. `
          : "A free top-up arrives every day. ") +
        (shopShut(rules)
          ? "Points can't be cashed out, sold or traded."
          : "You can't cash points out, sell them or trade them."),
    },
    odds: {
      title: "Pays fair odds on every pick",
      body: "A pick at 62% pays 1.61 times its stake: one divided by the chance, with no cut.",
    },
    limits: {
      title: "Holds the limits you set",
      body: `A daily limit tightens at once and loosens ${loosensAfter(rules)}. A break can't be cut short.`,
    },
  }),
  pointsLabel: (bonus: string, topUp: string) =>
    `A new player's balance: ${bonus} points, with the free daily top-up of ` +
    `${topUp} ready to claim.`,
  pointsLabelBare: "A new player's balance, with the free daily top-up ready to claim.",
  fairChance: "Chance of yes",
  fairOdds: (probability: string) => `Fair odds, 1 ÷ ${probability}`,
  fairTaken: `Taken by ${APP_NAME}`,
  fairPays: (stake: string) => `A ${stake}-point pick pays`,
  fairLabel: (chance: string, odds: string, stake: string, payout: string) =>
    `A pick at ${chance} has fair odds of ${odds}, one divided by the chance. ${APP_NAME} ` +
    `takes 0%, so ${stake} points pay ${payout}.`,
  limitsLabel: (lengths: string[]) =>
    "The limits you can set: a daily limit on stakes" +
    (lengths.length ? `, and a break of ${list(lengths)}` : ", and a break") +
    ", which cannot be cut short once it starts.",
  breakLengths: (hours: number[]) => hours.map(breakLength),

  // The margin, said once, large.
  marginLabel: "What a bookmaker's margin takes",
  // Under the figures: why a slip of many picks costs most. (The guide to
  // stopping is linked from "Stop gambling", the section before this one.)
  marginGuides: [{ label: "Read why parlays cost more", guide: "why-parlays-are-a-bad-bet" }],
  marginStatement: (figures: { legs: number; margin: string; take: string } | null) =>
    figures
      ? {
          lead:
            `On ${articleFor(countWord(figures.legs)).toLowerCase()} ${countWord(figures.legs)}-pick bet with ${articleFor(figures.margin).toLowerCase()} ${figures.margin} margin on each ` +
            `pick, a bookmaker keeps ${figures.take} of the stake before a single result is in. ` +
            `${APP_NAME} keeps `,
          strong: "none of it",
          end: ".",
        }
      : {
          lead:
            "On a bet of several picks with a margin on each, a bookmaker keeps part of every " +
            `stake before a single result is in. ${APP_NAME} keeps `,
          strong: "none of it",
          end: ".",
        },

  // What people think will happen: the market news. Each row says one of
  // `peopleThink`'s sentences. The title is the same for either window; the
  // intro says who "people" are and which window the list covers. On the front
  // page the section's heading says first what kind of thing this is (the
  // owner: "news based on market should be clear"), then the news' own name.
  movedTitle: (_window: "day" | "week") => "Market news: what people think will happen",
  movedIntro: (window: "day" | "week") =>
    "These chances come from people trading on Polymarket with real money. " +
    (window === "day"
      ? "Here is where they changed most since yesterday."
      : "Here is where they changed most in the past week."),
  movedNone:
    "No chance has changed much lately. When one does, it is listed here and on its own page.",
  // When the changes could not be read at all, which is not "nothing changed".
  movedUnread:
    "The latest chances could not be read just now. Reload in a minute and they should be back.",
  movedAll: "See every change",
  movedListHead: (window: "day" | "week") =>
    window === "day" ? "Since yesterday" : "In the past week",
  movedMeta: (category: string, event: string) => `${category} · ${event}`,

  // Questions.
  faqTitle: "Questions people ask first",
  faq: [
    {
      question: `Is ${APP_NAME} gambling?`,
      answer:
        "No. Points can't be bought for an edge or cashed out, so there is nothing to win or " +
        "lose but points.",
    },
    {
      question: "Where do the questions and chances come from?",
      answer:
        `From Polymarket's public market data. ${APP_NAME} is not affiliated with Polymarket ` +
        "and takes no money from it.",
      // Said again in the footer on every page: a short screen (a phone, a small
      // laptop) leaves it to that.
      spare: true,
    },
    {
      question: "What does a 62% chance mean?",
      answer:
        "People expect yes about 62 times in 100, the way a forecaster says 62% chance " +
        "of rain.",
      link: { label: "Read the guide to market odds", guide: "how-to-read-prediction-market-odds" },
    },
    {
      question: "What happens when a question ends?",
      answer:
        "When the real answer is in, every pick on it settles and the right ones pay their " +
        "points.",
    },
    {
      question: "Where can I find help if gambling is already a problem?",
      answer: `${APP_NAME} is not a treatment. Free, confidential help is listed on one page.`,
      link: { label: "Get free help", href: "/help" },
    },
  ] as {
    question: string;
    answer: string;
    link?: { label: string; guide?: string; href?: string };
    spare?: boolean;
  }[],

  // The close: the promise again, one fact, and the name set large.
  closeTitle: (rules: Rules) =>
    rules
      ? `Free, with ${rules.signup_bonus.display} points to start`
      : "Free, with the same points for everyone",
  closeLine: "Nothing is taken from a pick.",
};

// ---------------------------------------------------------------------------
// Help
// ---------------------------------------------------------------------------

export type Resource = {
  region: string;
  name: string;
  contact?: string;
  /** The number as a phone dials it, for the tel: link: "+448088020133". */
  tel?: string;
  body: string;
  href: string;
  linkLabel: string;
};

export const help = {
  metaTitle: "Worried about gambling? Where to get free help",
  metaDescription:
    "Free, confidential help for a gambling problem: helplines and services around the world, " +
    "the signs worth taking seriously, and tools for stepping back.",

  title: "Worried about gambling?",
  lede:
    `${APP_NAME} is a game with no money in it. It is not a treatment, and it cannot help ` +
    "with a gambling problem on its own. The services below can. They are free and " +
    "confidential, and they are run by people who do this every day.",

  emergencyTitle: "If you are in immediate danger",
  emergency:
    "If you are thinking about harming yourself, or you are not safe right now, call your " +
    "local emergency number. This cannot wait for a web page.",

  resourcesTitle: "People to talk to",
  resources: [
    {
      region: "Anywhere in the world",
      name: "Gambling Therapy",
      body:
        "Free online support for anyone affected by gambling, in many languages: live text " +
        "chat with an advisor, peer forums and email. Run by the UK charity Gordon Moody. " +
        "If your country is not listed below, start here. They can point you to services near you.",
      href: "https://www.gamblingtherapy.org/",
      linkLabel: "gamblingtherapy.org",
    },
    {
      region: "United Kingdom",
      name: "GamCare: National Gambling Helpline",
      contact: "0808 8020 133",
      tel: "+448088020133",
      body: "Free to call, 24 hours a day, every day of the year. Also by live chat and WhatsApp.",
      href: "https://www.gamcare.org.uk/get-support/talk-to-us-now/",
      linkLabel: "gamcare.org.uk",
    },
    {
      region: "United States",
      name: "National Problem Gambling Helpline",
      contact: "1-800-MY-RESET (1-800-697-3738)",
      tel: "+18006973738",
      body:
        "Call or text, or chat online. Free and confidential, run by the National Council on " +
        "Problem Gambling, and it connects you with help in your state.",
      href: "https://www.ncpgambling.org/help-treatment/",
      linkLabel: "ncpgambling.org",
    },
    {
      region: "Many countries",
      name: "Gamblers Anonymous",
      body:
        "Peer support from people who have been there. Meetings in person and online; the " +
        "site has a directory.",
      href: "https://www.gamblersanonymous.org/",
      linkLabel: "gamblersanonymous.org",
    },
  ] satisfies Resource[],
  call: (name: string, number: string) => `Call ${name} on ${number}`,
  resourcesNote:
    "Phone numbers change. Each link goes to the service's own page, which is always the " +
    "authority. Details here were last checked in November 2026.",

  signsTitle: "Signs worth taking seriously",
  signsIntro: "It may be time to talk to someone if gambling means you are:",
  signs: [
    "spending more money or time on it than you meant to",
    "going back to try to win what you lost",
    "hiding it, or lying about it, to people close to you",
    "borrowing, selling things, or missing bills to keep going",
    "feeling restless or irritable when you try to cut down",
    "finding it has pushed aside work, study or people you care about",
  ],
  signsOutro:
    "None of these is a diagnosis. They are the things people who got help often wish " +
    "they had noticed sooner.",

  toolsTitle: "What this site can and cannot do",
  tools: (rules: Rules) => [
    {
      title: "A daily limit",
      body:
        "Cap what you can stake in a day. You can lower it at once; raising it takes " +
        (rules ? duration(rules.limit_loosen_delay_hours) : "a day") +
        ".",
    },
    {
      title: "A break",
      body:
        "Pause predicting for " +
        (rules ? list(rules.break_options_hours.map(duration)) : "a while") +
        ". It cannot be cut short.",
    },
    {
      title: "A reality check",
      body: "Your record in plain numbers, and what the same record would have cost with real money.",
    },
    {
      title: "Leaving",
      body: "Delete your account from the account page whenever you like. Nothing is held back.",
    },
  ],
  toolsCta: "Open limits and breaks",

  recoveryTitle: "If you are in recovery",
  recovery:
    "Be honest with yourself about how this feels. For some people a game like this scratches " +
    "the itch safely. For others, odds and stakes of any kind stir up the urge to bet for " +
    "real. If that is you, this is not the right place. Take a break or delete your account, " +
    "and talk it through with one of the services above. Stepping away from here costs you nothing.",
};

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

export const about = {
  metaDescription:
    `How ${APP_NAME} works: fair odds with no house margin, points with no cash value, real ` +
    "questions from live prediction markets, and what was deliberately left out.",

  title: "How it works",
  lede:
    "The rules, the arithmetic, and how it is built. Nothing here is hidden behind a " +
    "terms page, because the whole point is that there is no catch.",

  rulesTitle: "The rules",
  rulesIntro: `The figures ${APP_NAME} runs on, read from its live settings.`,
  rulesUnavailable:
    "The live rules could not be read just now. Reload in a minute and they should be back. " +
    "They are the same for everyone.",
  // The rules at a glance: one row each, the figure in the middle.
  ruleRows: (rules: GameRules) => [
    {
      label: "Starting balance",
      value: `${rules.signup_bonus.display} points`,
      note: "The same for everyone, free.",
    },
    {
      label: "Daily top-up",
      value: `${rules.daily_topup.display} points`,
      note: "Claimed once a day.",
    },
    {
      label: "Stake on a slip",
      value: `${rules.min_stake.display} to ${rules.max_stake.display} points`,
      note: "Your choice, within the range.",
    },
    {
      label: "Picks on a slip",
      value: `Up to ${rules.max_legs}`,
      note: "Every pick must be right for the slip to pay.",
    },
    {
      label: "Longest odds",
      value: `${oddsCeiling(rules)} to 1`,
      note: "The most a slip can multiply its stake by.",
    },
    {
      label: "Payout cap",
      value: `${rules.payout_cap.display} points`,
      note: "The most one slip can return.",
    },
    {
      label: "Margin",
      value: "None",
      note: "Odds are 1 ÷ the chance of the pick.",
    },
    {
      // The game's own price for a pick, which the API holds inside this
      // band: a question the market has beyond it is dealt at the edge.
      label: "Price range",
      value: `${percent(rules.min_prob)} to ${percent(rules.max_prob)}`,
      note:
        `A question the market puts below ${percent(rules.min_prob)} is priced at ` +
        `${percent(rules.min_prob)}, one above ${percent(rules.max_prob)} at ` +
        `${percent(rules.max_prob)}.`,
    },
    {
      label: "Daily limit",
      value: "Yours to set",
      note: `Lower it at once; raising it takes ${duration(rules.limit_loosen_delay_hours)}.`,
    },
    {
      label: "Breaks",
      value: list(rules.break_options_hours.map(duration)),
      note: "A break cannot be cut short.",
    },
    ...(selling(rules)
      ? [
          {
            label: "Extra points",
            value: `${price(rules.shop.price_per_thousand_cents, rules.shop.currency)} per 1,000`,
            note:
              "Optional. At most " +
              `${price(rules.shop.monthly_cap_cents, rules.shop.currency)} a month per account.`,
          },
        ]
      : []),
  ],
  reasonsTitle: "Why they are set this way",
  rules: (rules: Rules) => [
    {
      title: "Points have no value",
      body:
        (selling(rules)
          ? "There is no way to turn points into money, goods or prizes. "
          : "There is no way to buy points and no way to turn them into money, goods or prizes. ") +
        (rules
          ? `Everyone starts with ${rules.signup_bonus.display} and can claim a free ` +
            `${rules.daily_topup.display} every day. `
          : "Everyone starts with the same balance and can claim a free top-up every day. ") +
        "The top-up is the same every day: there is no streak, so missing one costs nothing.",
    },
    ...(selling(rules)
      ? [
          {
            title: "Paying is optional, and capped",
            body:
              "You never need to pay. If you want a bigger balance you can buy one: " +
              `${price(rules.shop.price_per_thousand_cents, rules.shop.currency)} per 1,000 ` +
              "points, at the same rate whatever the size of the pack, so there is no reason " +
              "to buy more than you came for. No account can spend more than " +
              `${price(rules.shop.monthly_cap_cents, rules.shop.currency)} in a month, you ` +
              "can set a lower limit of your own, and nothing is sold to anyone on a break. " +
              "Bought points are the same as free ones: they cannot be cashed out either.",
          },
        ]
      : []),
    {
      title: "Prices are fair",
      body:
        "If the market puts a chance at 40%, a right prediction returns 2.5 times the stake: " +
        "1 ÷ 0.40. That is the whole formula. On average a prediction is worth exactly what " +
        "was staked on it, so over time your points track how good your judgement is.",
    },
    {
      title: "Several picks multiply",
      body:
        (rules ? `Up to ${rules.max_legs} questions` : "Several questions") +
        " can go on one slip. The odds multiply and every pick has to be right. Two picks " +
        "from the same event are refused, because their outcomes are tied together and " +
        "multiplying them would misprice the pair.",
    },
    {
      title: "Long shots are capped",
      body:
        (rules
          ? `A slip can carry at most ${oddsCeiling(rules)} to 1, and no pick is priced ` +
            `below ${percent(rules.min_prob)} or above ${percent(rules.max_prob)}: a question ` +
            "the market puts beyond those is priced at the nearer one. "
          : "The longest price a slip can carry is capped, and so is a single pick's: a " +
            "question the market has all but settled is priced at a set floor or ceiling. ") +
        "Without that the quickest way up the ranking would be a lottery ticket, and " +
        "this is not a lottery.",
    },
    {
      title: "Results come from the real world",
      body:
        "A question settles when the market it mirrors resolves. If the source voids a " +
        "question, that pick is treated as though it was never on the slip and the rest stand.",
    },
    {
      title: "The ranking is for bragging",
      body:
        "It ranks settled predictions each month and shows each player as an initial and a " +
        "short code. There are no prizes. Prizes are the thing that turns a game into a " +
        "reason to chase.",
    },
  ],

  sourceTitle: "Where the questions come from",
  sourceFacts: [
    {
      key: "Where",
      value: "Polymarket",
      body: "Its public market data: the questions, and the crowd's price for each.",
    },
    {
      key: "How often",
      value: "About once a minute",
      body:
        `${APP_NAME}'s server reads the prices while it is running. Your browser never ` +
        "contacts Polymarket.",
    },
    {
      key: "When",
      value: "Dated",
      body: "The pages of questions and changes say when their prices were read, in UTC.",
    },
  ],
  source:
    "Questions and live prices are read from Polymarket's public market data. " +
    `${APP_NAME} is not affiliated with Polymarket, takes no part in its markets and places ` +
    "no trades anywhere. It only borrows the questions and the crowd's estimate of the odds.",

  absentTitle: "What was deliberately left out",
  absentIntro:
    "This codebase started life as a conventional betting-style product. These were removed, " +
    "not switched off:",
  absent: [
    "Buying points with real money",
    "A house margin on every pick, compounding on longer slips",
    "Prizes, and anything redeemable",
    "Limited-time boosted odds",
    "A bonus for adding more picks to a slip",
    "A balance that decays if you stay away",
    "Streak bonuses that punish a missed day",
    "A ticker of other people's wins",
    "Rewards for recruiting friends",
  ],

  buildEyebrow: "For developers",
  buildTitle: "How it is built",
  buildIntro:
    "A small system with the parts a larger one has, each doing one job. The source is open.",
  build: [
    {
      title: "Web tier",
      body:
        "Next.js on the server holds the session in an HttpOnly cookie and forwards an " +
        "explicit allowlist of requests. The browser never sees a token or the API's address.",
    },
    {
      title: "API",
      body:
        "FastAPI over asyncpg. Sign-in is email and password hashed with Argon2id off the " +
        "event loop, throttled per address and per account in Redis.",
    },
    {
      title: "Ledger",
      body:
        "Every point that moves is a row in an append-only PostgreSQL ledger. A trigger keeps " +
        "the balance in step and refuses an overdraft; idempotency keys make a retried request " +
        "safe.",
    },
    {
      title: "Workers",
      body:
        "Scheduled jobs discover markets, sync prices, settle results and roll up the " +
        "ranking. A lease in the database keeps several replicas from doing the same work twice.",
    },
    {
      title: "Limits and breaks",
      body:
        "Both are checked under a row lock in the same transaction that saves a prediction, " +
        "so two requests arriving together cannot both slip through.",
    },
    {
      title: "Tests",
      body:
        "More than five hundred automated tests cover pricing, settlement, sign-in, throttling " +
        "and the limits and breaks, alongside schema invariants checked in SQL.",
    },
  ],
  buildRepo: "Read the source on GitHub",
  buildBy: (name: string) => `Built by ${name}.`,
};

// ---------------------------------------------------------------------------
// Mission
// ---------------------------------------------------------------------------

export type Source = { label: string; href: string };

export const mission = {
  metaTitle: "Our mission",
  metaDescription:
    `Why ${APP_NAME} exists: to keep the pleasure of predicting and remove the money, ` +
    "the hidden margin and the tricks that make gambling harmful. What we do, and what we will not.",

  eyebrow: "Our mission",
  title: "Keep the game. Lose the gambling.",
  lede:
    `${APP_NAME} exists so that calling an outcome (having a view, committing to it, ` +
    "finding out whether you were right) is something anyone can enjoy without putting " +
    "their money or their peace of mind on the table.",

  beliefsTitle: "What we believe",
  beliefs: [
    {
      title: "Predicting is worth enjoying",
      body:
        "Guessing what happens next is one of the oldest games there is, and one of the few " +
        "that makes you better at thinking. It rewards paying attention, changing your mind " +
        "and admitting what you do not know. None of that needs money.",
    },
    {
      title: "The harm is in the design",
      body:
        "Betting products are built by capable people to keep someone playing " +
        "past the point they meant to stop: a fee folded into every price, offers with a " +
        "clock on them, streaks that punish a day off. People hurt by them are not weak. " +
        "They are outmatched.",
    },
    {
      title: "An alternative has to be good",
      body:
        "Telling people to stop is not a plan. Something to do instead only works if it is " +
        "worth choosing for its own sake (real questions, live prices, a record that means " +
        "something) and if it is free of the things that do the damage.",
    },
  ],

  scaleTitle: "Why it matters",
  // The page's strongest numbers, set as figures. Each keeps the word that
  // qualifies it in the sources ("about", "around") and names its source;
  // `source` is the place of that source in `scaleSources`.
  scaleFigures: [
    {
      qualifier: "About",
      figure: "1.2%",
      unit: "",
      what: "of the world's adults have a gambling disorder.",
      who: "Adults around the world",
      when: "December 2024",
      source: 0,
    },
    {
      qualifier: "Around",
      figure: "80",
      unit: "million",
      what: "adults live with gambling disorder or problematic gambling.",
      who: "Adults around the world",
      when: "2024",
      source: 1,
    },
    {
      qualifier: "Close to",
      figure: "450",
      unit: "million",
      what: "adults gamble at some level of risk, an extrapolation from surveys that includes the 80 million.",
      who: "Adults around the world",
      when: "2024",
      source: 1,
    },
    {
      qualifier: "Approaching",
      figure: "$700",
      unit: "billion",
      what: "a year lost to gambling by 2028, in US dollars, in a projection the commission reports.",
      who: "Money lost to gambling, worldwide",
      when: "Projected for 2028",
      source: 1,
    },
  ],
  // The two headcounts of the Lancet commission, drawn side by side from zero.
  scaleBars: {
    title: "Around 80 million adults live with gambling disorder, and an estimated 450 million gamble at some level of risk",
    unit: "Adults around the world, in millions",
    items: [
      { label: "Live with gambling disorder or problematic gambling", value: 80, printed: "80 million" },
      { label: "At some risk (includes the 80 million)", value: 450, printed: "450 million" },
    ],
  },
  scaleBy: [
    "The World Health Organization's estimate",
    "A commission in The Lancet Public Health, 2024",
  ],
  scale: [
    "Those are large numbers and they are hard to feel. Each one is a person, and usually a " +
    "household around them. Most never ask for help. Many started with something that " +
    "looked like a bit of fun on a phone.",
  ],
  scaleSources: [
    {
      label: "World Health Organization, Gambling fact sheet (December 2024)",
      href: "https://www.who.int/news-room/fact-sheets/detail/gambling",
    },
    {
      label: "The Lancet Public Health Commission on gambling (2024)",
      href: "https://doi.org/10.1016/S2468-2667(24)00167-1",
    },
  ] satisfies Source[],
  sourcesLabel: "Sources",

  doTitle: "What we do",
  commitments: (rules: Rules) => [
    {
      title: "A place to play that never needs your money",
      body:
        (rules
          ? `Playing is free, for good: everyone starts with ${rules.signup_bonus.display} ` +
            `points and can claim ${rules.daily_topup.display} more each day. `
          : "Playing is free, for good: everyone starts with the same points and can claim " +
            "more each day. ") +
        "There is nothing to win and no way to take anything out. That is not a policy that " +
        "might change next quarter: the code that would pay out does not exist." +
        (selling(rules)
          ? " You can buy extra points to help keep the site running, within a monthly cap " +
            "that nobody can raise in a hurry."
          : ""),
    },
    {
      title: "Exact numbers",
      body:
        "Odds here are exactly one divided by the probability, with nothing taken out. Every " +
        "prediction shows the chance it is right beside what it would pay, and a reality " +
        "check shows your own record alongside what it would have cost at a bookmaker.",
    },
    {
      title: "Brakes that hold",
      body:
        "A daily limit you can lower in a second and raise only after a day. A break that " +
        "cannot be cancelled once it starts. A reminder when you have been here a while. " +
        "They are enforced by the server, because willpower is the wrong tool for the job.",
    },
    {
      title: "Things worth reading",
      body:
        "Plain-English guides to how odds, margins and prediction markets work, and " +
        "to stepping back from gambling. Each one lists its sources. " +
        "Anyone with an account can write too, and everything is read before it is published.",
    },
    {
      title: "A clear door to real help",
      body:
        "This is a game, not a treatment. Every page links to free, confidential services " +
        "run by people who do this every day, and we would rather you used them than us.",
    },
  ],

  wontTitle: "What we will not do",
  wont: (rules: Rules) => [
    "Pay out, in any form. Points cannot be cashed out, traded or redeemed, so there is " +
    "nothing to win and nothing to chase.",
    "Make anyone pay to play. The free points never stop.",
    ...(selling(rules)
      ? [
          "Sell points without a limit, on credit, at a discount for buying more, or to " +
          "anyone who is on a break.",
        ]
      : []),
    "Carry advertising, sponsorship or affiliate links from gambling companies.",
    "Earn anything from sending someone to a betting or trading site.",
    "Use streaks, countdowns, near-miss messages or anything else built to bring you back.",
    "Sell or share personal data, or run advertising trackers.",
    "Pretend that a game can treat an addiction.",
  ],

  forTitle: "Who this is for",
  forBody: [
    "People who enjoy calling sport, politics or markets and would rather not lose money " +
    "doing it. People cutting down who want somewhere for the same itch to go. People who " +
    "are curious how odds work, and would like to understand a margin before they " +
    "ever meet one.",
  ],
  notForTitle: "And who it is not for",
  notForBody: [
    "Anyone under 18. And anyone for whom odds and stakes of any kind stir up the urge to " +
    "bet for real. If that is you, the kindest thing this site can do is point you to " +
    "people who can help, and step out of the way.",
  ],
  notForLink: "Free, confidential help",

  measureTitle: "How we will know it is working",
  measureIntro:
    "Nothing here counts how long people stay, on purpose. We would call it " +
    "a success when:",
  measures: [
    "someone who was about to place a bet makes a prediction here instead, and that is enough;",
    "someone reads how a bookmaker's margin multiplies across an accumulator and never " +
    "builds one again;",
    "someone sets a limit, takes a break, or closes their account, and it works;",
    "someone opens the help page and makes the call.",
  ],

  // The story behind the name, shown only while the site carries that name:
  // under any other, the section would be explaining a word that is not there.
  nameApplies: APP_NAME === "Middlemost",
  nameTitle: `Why it is called ${APP_NAME}`,
  name: [
    "In 1907 the journal Nature printed a short report on a competition at a livestock " +
    "show in Plymouth. For sixpence, visitors could guess what a fat ox would weigh once it " +
    "had been slaughtered and dressed, and the closest guesses won prizes. 787 people took " +
    "part. Their guesses ranged widely. The one in the middle, with as many guesses above " +
    "it as below, was 1,207 pounds. The ox weighed 1,198.",
    "The report called that guess “the middlemost estimate”. It is the oldest demonstration " +
    "of something that still surprises people: ask enough of them one question, take " +
    "the middle of their answers, and you will usually be closer than almost any one of " +
    "them. Later studies found that it does not take money to work, only people who are " +
    "trying to be right. That is the idea this site is built on.",
  ],
  // The report's three figures, drawn as a small display beside the story.
  // Nothing else about the guesses is known to this page, so nothing else
  // is drawn: no spread, no shape, only how many there were and where the
  // middle one fell against the ox.
  nameNumbers: { guesses: 787, middle: 1207, ox: 1198 },
  nameFigure: {
    label: "The 1907 competition, from the report's own figures",
    guessesWord: "guesses",
    dots:
      "One dot for each guess, from the lowest to the highest. The ringed one is the middle " +
      "guess: as many guesses above it as below.",
    lower: "Lower guesses",
    higher: "Higher guesses",
    middle: "The middle guess",
    ox: "The ox",
    pounds: (weight: string) => `${weight} lb`,
    apart: (gap: string) => `${gap} lb apart.`,
    fromZero: "Both bars start at 0 lb.",
  },
  nameSources: [
    {
      label: "“Vox Populi”, Nature, 7 March 1907",
      href: "https://doi.org/10.1038/075450a0",
    },
    {
      label: "Servan-Schreiber and others, “Prediction markets: does money matter?” (2004)",
      href: "https://doi.org/10.1080/1019678042000245254",
    },
  ] satisfies Source[],

  paidTitle: "How it is paid for",
  paid: (rules: Rules, donations: boolean) => [
    "No advertising, and nothing from the gambling industry: no sponsorship, no affiliate " +
    "links, no selling of data. Those are the usual ways a site like this earns its keep, " +
    "and each of them would put it on the wrong side of the people it is for.",
    selling(rules) || donations
      ? "That leaves the people who use it. " +
        (selling(rules) && donations
          ? "You can donate, or buy extra points."
          : selling(rules)
            ? "You can buy extra points."
            : "You can donate.") +
        " Nobody has to, the game is the same either way, and what comes in goes on servers " +
        "and the time it takes to keep the place running."
      : "For now that leaves the person who built it, who pays the bills. If that changes, " +
        "this page and the support page will say so before anything is asked of you.",
  ],
  paidLink: "How to support the site",

  independenceTitle: "Independent, free and open",
  independence:
    `${APP_NAME} is free to play and its source code is public, so anyone can check that it ` +
    "does what this page says. It is run independently and takes no money from the gambling " +
    "industry.",

  ctaPlay: "Make a prediction",
  ctaRead: "Read the guides",
  ctaHelp: "Worried about gambling?",
};

// ---------------------------------------------------------------------------
// Privacy
// ---------------------------------------------------------------------------

export const PRIVACY_UPDATED = "2026-11-26";

export const privacy = {
  metaTitle: "Privacy",
  metaDescription:
    `What ${APP_NAME} stores about you, what it never collects, and how to delete it. ` +
    "Written in plain language.",

  title: "What this site knows about you",
  lede:
    "As little as it can. This page says exactly what is stored, why, and how to remove it. " +
    "It is a plain description of how the site works rather than a legal document.",
  updatedLabel: "Last updated",
  updated: (when: string) => `Last updated ${when}`,
  indexLabel: "On this page",
  indexCount: (count: number) => `${count} sections`,

  sections: [
    {
      id: "guest",
      title: "If you are a guest",
      body: [
        "A guest account is a random identifier kept in a cookie in your browser, with your " +
        "points and your predictions stored against it. There is no name and no email. Clear " +
        "the cookie and the account is unreachable.",
      ],
    },
    {
      id: "account",
      title: "If you create an account",
      body: [
        "Your email address, used only to sign in. Nothing on this site sends email, so the " +
        "address is never written to and never verified.",
        "Your password, stored only as an Argon2id hash. Nobody who runs the site can read it.",
        "The display name you choose, your predictions and points, any limits or breaks you " +
        "set, messages you send through the account page, and articles you write.",
      ],
    },
    {
      id: "visible",
      title: "What other people can see",
      body: [
        "The ranking shows the first letter of your display name and a four-character code " +
        "that changes every month, and nothing else. If you publish an article, your " +
        "display name appears on it as the byline. Everything else is private to you and to " +
        "the person who runs the site.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and your browser",
      body: [
        "Two cookies, both set when you start as a guest or sign in: one that holds your session and " +
        "cannot be read by scripts, and one that says only that you are signed in, so the " +
        "page can show the right links. Your session-reminder setting is kept in your " +
        "browser and never sent anywhere.",
        "There are no advertising cookies, no tracking pixels and no third-party scripts.",
      ],
    },
    {
      id: "visits",
      title: "Counting visits",
      body: [
        "Page views are counted in aggregate, without cookies, using the privacy-friendly " +
        "analytics provided by the site's host. It records which page was viewed, the site " +
        "that linked to it, the country, and the type of device and browser. It does not " +
        "identify you and does not follow you to other sites.",
        "To slow down abuse, the address you connect from is used for a few minutes to limit " +
        "repeated sign-up and sign-in attempts. It is not stored with your account.",
      ],
    },
    {
      id: "others",
      title: "Who else is involved",
      body: [
        "The companies that host the site, its database and its application process data on " +
        "its behalf and keep ordinary server logs for a limited time. Market prices come " +
        "from Polymarket's public data, fetched by the site's own servers; your browser " +
        "never contacts Polymarket.",
        "Your data is not sold, and nothing is shared with advertisers or gambling companies.",
      ],
    },
    {
      id: "payments",
      title: "If you pay for anything",
      body: [
        "Payments are taken by Stripe, on Stripe's own page. Your card details go to Stripe " +
        "and never reach this site; what Stripe does with them is covered by Stripe's " +
        "privacy policy. When a purchase is started, Stripe is sent the amount and a random " +
        "reference for it, not your name, your email address or your account.",
        "This site keeps a record of each purchase: the amount, the date, how many points it " +
        "was for, and Stripe's reference. That record is kept even if you delete your " +
        "account, because it is a financial record and may be needed for a refund or for " +
        "accounts. It is not linked to your email once the account is gone.",
        "A donation is made entirely on Stripe's page and is not connected to your account " +
        "here at all.",
      ],
    },
    {
      id: "deleting",
      title: "Changing or deleting it",
      body: [
        "You can change your display name, withdraw or delete anything you have written, and " +
        "delete your account, all from the account page. Deleting an account takes effect " +
        "at once: your email, password, name, messages and articles are removed. Your past " +
        "predictions remain as anonymous entries, because other people's results and the " +
        "month's ranking were worked out from them.",
      ],
    },
    {
      id: "questions",
      title: "Questions",
      body: [
        "Use “Write to us” on the account page. Replies appear there too.",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// What moved, and a page for each question
// ---------------------------------------------------------------------------

/** Where the prices come from, said the same way wherever they are shown. */
export const PRICE_SOURCE =
  "Prices are read from Polymarket's public market data. " +
  `${APP_NAME} is not affiliated with Polymarket and takes no money from it.`;

/**
 * "up 25 percentage points", "down 1 percentage point", "unchanged": a change
 * in a chance, in words. "Points" alone are the game's currency and nothing
 * else, so a change is never written in them.
 */
export function changeInWords(points: string, direction: "up" | "down" | "flat"): string {
  if (direction === "flat") return "unchanged";
  return `${direction} ${points} percentage ${Number(points) === 1 ? "point" : "points"}`;
}

/** The line that dates a page's figures, and what it says while newer ones are fetched. */
export const asOf = {
  // Printed as "As of <the time>. Dates and times are in UTC."
  label: "As of",
  zone: "Dates and times are in UTC.",
  looking: "That is a while ago. Newer figures are loading.",
  gaveUp: "Newer figures could not be read just now. Reload in a minute and they should be back.",
};

/** Shown inside a link to a question while its page is on the way: the first
 * after half a second, the second only if it is still not there after six. */
export const FETCHING = "Loading…";
export const FETCHING_SLOWLY = "This is taking longer than usual. It can take up to a minute.";

export const movesPage = {
  metaTitle: "What people think: the biggest changes in prediction market odds",
  metaDescription:
    "What people trading on a real prediction market think will happen, and where that " +
    "changed most in the last day and week. No tips, and nothing to bet.",

  title: "What people think will happen",
  lede:
    "The questions whose chance changed most in the last day and the last week. The " +
    "chances come from people trading on Polymarket with real money.",
  notATipLine: "Each change is reported here, not explained, and none of it is a tip.",
  // Over each list: when its "then" is, a day or a week before the change
  // figures were read. "Now" is the page's own time, in its "As of" line.
  sectionFrom: (start: string) => `Each change is measured from ${start} to now.`,

  dayTitle: "In the last day",
  weekTitle: "In the last week",
  count: (shown: number) =>
    shown === 1 ? "1 question" : `${shown} questions, the biggest change first`,
  windowWords: { day: "in a day", week: "in a week" },
  // A move whose own figure was read at another time than the rest of the
  // list, so its "then" is another moment: its own start.
  rowFrom: (start: string) => `Measured from ${start}`,
  emptyDay: (size: string) =>
    `No chance has changed by ${size} percentage points or more in the last day.`,
  emptyWeek: (size: string) =>
    `No chance has changed by ${size} percentage points or more in the last week.`,
  unavailable:
    "The chances could not be read just now. Reload in a minute or two and they should be " +
    "back. The rest of the site still works.",

  keyTitle: "How to read a row",
  keyThen: "then",
  keyNow: "now",
  key: [
    "The hollow mark is the chance people gave then. The filled mark is the chance they give now.",
    "Every row has the same track from 0% to 100%, so a longer arrow is a bigger change.",
  ],

  rulesTitle: "What counts as a change",
  rules: (day: string, week: string, hours: number, margin: string) => [
    `At least ${day} percentage points in a day, or ${week} in a week.`,
    `Open questions only, more than ${hours} hours before they close.`,
    `None within ${margin} percentage points of 0% or 100%: that is a result arriving.`,
    "From the chance then to the chance now, so a change that came back is not listed.",
  ],

  notATipTitle: "A change is not a tip",
  notATip: [
    "A chance changes when the people trading change their minds, or when one large trade " +
      "pushes the price. Sometimes that is news arriving. Sometimes it is one opinion in a " +
      "market with few traders.",
    "This page cannot tell you which, and neither can anyone who says they can. Some " +
      "changes hold and many drift back. Nothing here says what happens next.",
  ],

  allLink: "Browse every question",
};

export const questionsPage = {
  metaTitle: "Every question: live prediction market odds, without the betting",
  metaDescription:
    "Every question this site follows, by subject: what is asked, and what the market " +
    "currently puts the chance at. Read them freely; nothing here can be bet on.",
  title: "Every question",
  lede:
    `Every question ${APP_NAME} follows, by subject. Each one has a page with its chance of ` +
    "yes, how that has changed, and its chart.",
  countsLabel: "Questions by subject",
  openCount: (open: number) => `${open} open`,
  finishedCount: (finished: number) => `${finished} finished`,
  finished: "Finished",
  finishedIntro:
    "Questions that have closed or been resolved, the most recent first. Their pages keep " +
    "the record.",
  finishedShown: (shown: number, total: number) => `The ${shown} most recent of ${total}.`,
  finishedStates: {
    closed: "Closed, waiting for a result",
    resolved: "Resolved",
  },
  others: "Other questions",
  // Where a family's questions differ, read aloud in its heading.
  slot: "…",
  unavailable: "The list of questions could not be read just now. Reload in a minute and it should be back.",
  empty: "There are no questions to list yet. They are read from the market every hour.",
  count: (shown: number) => (shown === 1 ? "1 question" : `${shown} questions`),

  // For the filter, which runs in the browser and so is handed plain words:
  // {shown} and {total} are filled in there.
  filter: {
    search: "Find a question",
    placeholder: "Bitcoin, Sweden, the Fed",
    subject: "Subject",
    state: "State",
    all: "All",
    states: { open: "Open", closed: "Waiting for a result", resolved: "Resolved" },
    showingAll: "Showing all {total} questions",
    showing: "Showing {shown} of {total} questions",
    sectionCount: "{shown} of {total}",
    none: "No question matches. Try a shorter word, or clear the search.",
    clear: "Clear the search",
  },
};

export const questionPage = {
  // No figure in either: a search result is read days after it was written,
  // and a chance quoted there would by then be somebody else's old number
  // under this site's name.
  metaDescription: (question: string) =>
    "What the market puts the chance at, how that has changed over the last week, when " +
    `the question closes, and what the number does and does not mean. Asked: ${question}`,
  resolvedDescription: (question: string, outcome: string) =>
    `Resolved: ${outcome}. How the market's chance moved before the end, and how the ` +
    `answer was decided. Asked: ${question}`,

  trail: "Questions",
  // The state of a question in a word, and then in a sentence beside it.
  stateWords: {
    open: "Open",
    closed: "Closed",
    resolved: (outcome: string) => `Resolved ${outcome}`,
    void: "Cancelled",
    unfollowed: "No longer followed",
  },
  states: {
    open: (closes: string) => `Predictions close on ${closes}.`,
    closed: (when: string) => `Closed to predictions on ${when}, and waiting for its result.`,
    resolved: (when: string) => `Settled on ${when}.`,
    void: "Its source called it off, so nobody was right or wrong about it.",
    unfollowed: (when: string) => `The price shown is the last one ${APP_NAME} read, on ${when}.`,
  },
  lastPrice: "Last price",
  answerWord: "was the answer",

  changesTitle: "What people thought before",
  // Each over a track: "In the last day 97% → 22%", from where it stood then
  // to the price at the top of the page.
  windows: { day: "In the last day", week: "In the last week" },
  // A window with no figure, for a question that is not younger than it (one
  // that is says "No figure for the week yet").
  noFigure: { day: "No figure for the day", week: "No figure for the week" },

  // The week's range, named for the week only where its figures cover one.
  // Otherwise it says the dates they cover: a question younger than a week, a
  // finished one whose figures end with it, and the site's own record, which
  // has holes in it.
  rangeTitle: { live: "Lowest and highest this week", last: "Lowest and highest in its last week" },
  rangeSince: {
    title: (since: string) => `Lowest and highest since ${since}`,
    sentence: (since: string) => (low: string, high: string, nowWord: string, now: string) =>
      `Since ${since}: lowest ${low}, highest ${high}. ${nowWord} ${now}.`,
  },
  rangeBetween: {
    title: (from: string, to: string) => `Lowest and highest, ${from} to ${to}`,
    sentence: (from: string, to: string) => (low: string, high: string, nowWord: string, now: string) =>
      `From ${from} to ${to}: lowest ${low}, highest ${high}. ${nowWord} ${now}.`,
  },
  // Over the one figure of a range whose lowest and highest print the same.
  rangeFlat: "Unchanged at",
  rangeRecorded: {
    title: (since: string) => `Lowest and highest recorded since ${since}`,
    sentence: (since: string) => (low: string, high: string, nowWord: string, now: string) =>
      `Of the prices recorded since ${since}, with gaps: lowest ${low}, highest ${high}. ${nowWord} ${now}.`,
  },

  // Not "the last week": a new question has less than a week to show, and a
  // finished one's week is not the last. The dates are under the chart.
  chartTitle: "Price history",
  chartSource: {
    source: "The chance of yes by the hour, from the market's own history.",
    own: `The chance of yes as ${APP_NAME} recorded it, with gaps where it was not running.`,
    none: "There is no price history to show for this question.",
  },
  chartScale: "The scale is always 0% to 100%, so a small change looks small.",

  meaningTitle: "What the number means",
  meaning: {
    live: (inHundred: string, band: string) => `People give yes ${inHundred} in 100: ${band}.`,
    last: (inHundred: string, band: string) =>
      `At its last price, people gave yes ${inHundred} in 100: ${band}.`,
    fewerThanOne: "fewer than 1",
    moreThan99: "more than 99",
    // For a price held on the game's band, which says only "1% or less".
    atMost: (count: string) => `at most ${count}`,
    atLeast: (count: string) => `at least ${count}`,
    orLess: (price: string) => `${price} or less`,
    orMore: (price: string) => `${price} or more`,
    bands: {
      noAlmost: "close to ruled out",
      noVery: "very unlikely",
      no: "unlikely, though far from ruled out",
      noLean: "a little less than even",
      even: "close to even",
      yesLean: "a little better than even",
      yes: "likely, though far from certain",
      yesVery: "very likely",
      yesAlmost: "close to certain",
    },
    contract: (price: string) =>
      `On Polymarket, a contract that pays 100 if the answer is yes trades at ${price}.`,
    about: (price: string) => `about ${price}`,
    lessThan: (price: string) => `less than ${price}`,
    moreThan: (price: string) => `more than ${price}`,
    estimate:
      "That is an estimate by the people trading, weighted by their money. It is not " +
      "knowledge, and it can stay wrong for a long time.",
    closed: "Predictions are closed while the market waits for the result.",
    resolved: (outcome: string) => `The answer was ${outcome}.`,
    resolvedRange: (low: string, high: string) =>
      `In its last week of trading, the market's chance of yes ran between ${low} and ${high}.`,
    // When its figures cover less than that week (see rangeSince).
    resolvedRangeFrom: (from: string, low: string, high: string) =>
      `From ${from} to its result, the market's chance of yes ran between ${low} and ${high}.`,
    void: "Its source cancelled it, so there is no answer to measure a prediction against.",
    unfollowed: `${APP_NAME} no longer reads this market, so the figures above are the last it saw.`,
  },
  meaningLink: "How to read prediction market odds",

  decidedTitle: "How the answer is decided",
  decidedIntro: "In the market's own words.",
  decidedMore: "Read the rest of the rules",

  playTitle: "What do you think is going to happen?",
  playBody:
    "Say what you think with points instead of money. The points are free, and there is " +
    "nothing else to win or lose.",
  playCta: "Make a prediction",
  // Shown in that panel when the game's price for this question sits on the
  // edge of its band and so differs from the market's figure above. Every
  // figure in it prints as the game prints a chance.
  playBand: (low: string, high: string, yes: string, no: string) =>
    `${APP_NAME} prices every pick between ${low} and ${high}, so here yes is at ${yes} and no at ${no}.`,

  // Under the line that dates the page, when the chance shown is the
  // market's own last reading and that is a while older than the page.
  readingAt: (when: string) => `The chance shown is the market's latest reading, from ${when}.`,
  movesLink: "See what else changed",
};

export const articlesPage = {
  metaTitle: "Guides to odds, prediction markets and quitting gambling",
  metaDescription:
    "Plain-English guides to how betting odds and prediction markets work, and to " +
    "stepping back from gambling, with sources and no affiliate links.",

  // The page's name, the word the header and every guide's trail use for it.
  title: "Guides",
  lede:
    "How odds and prediction markets work, and how to step back from gambling when " +
    "it stops being fun. Each guide lists its sources at the end.",

  // The way in for somebody new: the first guide shown large, the next two
  // beside it. A slug that is not a guide is skipped.
  startTitle: "Start here",
  startIntro:
    "New to this? Read these three in order: what a prediction market is, what its prices " +
    "mean, and where a bookmaker's fee hides.",
  startPath: [
    "what-is-a-prediction-market",
    "how-to-read-prediction-market-odds",
    "bookmaker-margin-explained",
  ],
  groupsTitle: "Every guide, by topic",
  guideCount: (count: number) => (count === 1 ? "1 guide" : `${count} guides`),

  // Inside a guide.
  tocLabel: "On this page",
  tocCount: (count: number) => (count === 1 ? "1 section" : `${count} sections`),
  tableLabel: (n: number) => `Table ${n}`,
  anchorLabel: (heading: string) => `Link to the section “${heading}”`,
  tryOther: "Read our mission",

  // In the order they appear on the page.
  topics: {
    "prediction-markets": {
      title: "Prediction markets",
      blurb:
        "What they are, what a price means, and how the real-money and play-money kinds differ.",
    },
    odds: {
      title: "How odds work",
      blurb:
        "Where a bookmaker's margin sits, why it multiplies, and what your mind does with a near miss.",
    },
    "stepping-back": {
      title: "Stepping back from gambling",
      blurb: "Practical steps, the tools that block betting, and the people who can help.",
    },
    // The round 2 group; its words are `gamblingGuides` below.
    "what-gambling-does": {
      title: "What gambling does",
      blurb: "What it costs, how it works on the brain, and where else it now turns up.",
    },
  },

  readersTitle: "From readers",
  readersIntro:
    "Written by people who use the site: their own views and experience, read before publishing.",
  readersEmpty: "Nothing from readers yet. Yours could be the first.",

  writeTitle: "Have something worth saying?",
  writeBody:
    "Anyone with an account can write here: what worked, what did not, what you wish you " +
    "had known sooner. Everything is read by a person before it is published.",
  writeCta: "Write an article",

  methodTitle: "How these are written",
  method:
    `The guides are written by the ${APP_NAME} project with the help of AI tools, checked ` +
    "against the sources listed at the foot of each one, and corrected when they turn out to " +
    "be wrong. They are general information, not medical, legal or financial advice.",
};

// ---------------------------------------------------------------------------
// Support
// ---------------------------------------------------------------------------

const DONATE_TERMS =
  "A coffee buys nothing here: no points, no perks, no badge. Payment is taken by Stripe on " +
  "Stripe's page, which shows the amount before you pay, and this site never sees your card.";

export const support = {
  metaTitle: `Support ${APP_NAME}`,
  metaDescription:
    `How ${APP_NAME} is paid for: no advertising and no gambling money, only optional ` +
    "support from the people who use it. What your money does, and the limits on taking it.",

  title: "Support Middlemost",
  lede:
    "There is no advertising here and no money from gambling companies. That is the point of " +
    "the place, and it means the bills are paid by the person who built it and by the " +
    "people who use it. If it has been useful to you, this is how to help it continue.",
  // The lede while there is no way to give: donations not open, nothing on
  // sale. The page then leaves out what the money is for.
  ledeClosed:
    "There is no advertising here and no money from gambling companies. That is the point of " +
    "the place, and for now it means the person who built it pays all the bills.",

  nothingYet:
    "Right now there is nothing to pay for: donations are not open and nothing is for sale. " +
    `If that changes, this page will say so first, and ${APP_NAME} will stay free either way.`,

  costsTitle: "What the money is for",
  costs: [
    "Servers, a database and a domain name.",
    "The time it takes to keep the questions fresh, read every article before it is " +
    "published, and answer the people who write in.",
    "Staying independent: every month this is paid for by its users is a month it does not " +
    "need an advertiser.",
  ],

  // "Buy me a coffee" on the button, with one plain sentence on what it pays
  // for (donatePays), then what it does not buy and who takes the payment
  // (donateTerms). donateBody is the two together, for a page that prints one
  // paragraph.
  donateTitle: DONATE_LABEL,
  donatePays: DONATE_PAYS,
  donateTerms: DONATE_TERMS,
  donateBody: `${DONATE_PAYS} ${DONATE_TERMS}`,
  donateCta: DONATE_LABEL,
  donateNote: "Opens Stripe's secure payment page.",
  donatePayee: (name: string) =>
    `Stripe's page will name ${name} as who you are paying. That is the account of the ` +
    "person who built this site, and it is where the money goes.",

  pointsTitle: "Buy extra points",
  pointsBody: (rules: GameRules) =>
    `You never need to: everyone starts with ${rules.signup_bonus.display} points and gets ` +
    `${rules.daily_topup.display} more every day, free. But if you would like a bigger ` +
    "balance you can buy one, and the money goes to keeping the site running.",
  pointsPriceLabel: "Packs",
  pointsPack: (pointsDisplay: string, cost: string) => `${pointsDisplay} points for ${cost}`,
  pointsTermsTitle: "The terms, in full",
  pointsTerms: (rules: GameRules) => [
    "Points have no cash value. They cannot be cashed out, transferred or exchanged for " +
    "anything, whether they were bought or free. You are paying to support the site and " +
    "to have more points, and for nothing else.",
    "One price per point. A bigger pack is never cheaper per point, so there is no reason " +
    "to buy more than you want.",
    `No account can spend more than ${price(rules.shop.monthly_cap_cents, rules.shop.currency)} ` +
    "in a calendar month. You can set a lower limit of your own, down to zero, which closes " +
    "the shop for you. Lowering it takes effect at once; raising it takes a day.",
    "Nothing is sold to anyone on a break, and buying points does not raise a daily limit.",
    `You must be ${rules.shop.min_age} or over and have an account.`,
  ],
  pointsCta: "Buy points",
  pointsCtaNote: "On your account page.",

  cautionTitle: "If buying points starts to feel like chasing",
  cautionBody:
    "Running out and wanting to win it back is the feeling this site was built to get people " +
    "away from. If you notice it here, treat it as a signal rather than a plan: set your " +
    "spending limit to zero under Limits and breaks, and let the free points be enough. And " +
    "if it is a feeling you know from somewhere else,",
  cautionLink: "there is free, confidential help.",

  refundsTitle: "Refunds",
  refundsBody:
    "Changed your mind? Use “Write to us” on your account page within 14 days of a purchase " +
    "and it will be refunded in full, and the points it bought removed from your balance. " +
    "Donations can be refunded the same way.",

  otherTitle: "Other ways to help",
  other: [
    {
      title: "Write something",
      body:
        "Anyone with an account can write an article. Something you learned the hard way " +
        "about odds, or about stopping, may be exactly what the next reader needs.",
      href: "/write",
      cta: "Write an article",
    },
    {
      title: "Tell others about us",
      body:
        "Somebody you know likes calling elections or the price of Bitcoin, or is trying to " +
        "bet less. A link from a friend does more than any advertisement, and this site " +
        "buys none.",
      href: "/",
      cta: "Go to the front page",
    },
    {
      title: "Check our work",
      body:
        "The source code is public. If anything here does not do what it says, saying so is " +
        "a contribution.",
      href: REPOSITORY_URL,
      cta: "Read the code",
    },
  ],
};

// ---------------------------------------------------------------------------
// A page that does not exist
// ---------------------------------------------------------------------------

export const notFoundPage = {
  metaTitle: "Page not found",
  title: "Page not found",
  lede:
    "The address may be mistyped, or the page has moved. Every question on the site is listed " +
    "on one page.",
  questionsLink: "See every question",
  homeLink: "Go to the front page",
};

// ---------------------------------------------------------------------------
// The market news, said as people talk (round 2)
//
// The owner: "news based on market should be clear. people think this." So a
// change in a chance is a sentence somebody would say: "People now give this
// a 44% chance. Yesterday it was 16%." The figures are passed in as the page
// prints them (lib/viz.ts: pct, pctHeld, printedChange), and a change is
// never written in "points": points are what a player holds.
//
// "People" are the people trading on Polymarket. A page that uses these
// sentences says so once (`who`, or its own intro).
// ---------------------------------------------------------------------------

/** A printed chance said aloud: "≤1%" is "1% or less", "<0.1%" is "less than 0.1%". */
function spoken(figure: string): string {
  const bare = figure.replace(/^[<>≤≥]/, "");
  if (figure.startsWith("≤")) return `${bare} or less`;
  if (figure.startsWith("≥")) return `${bare} or more`;
  if (figure.startsWith("<")) return `less than ${bare}`;
  if (figure.startsWith(">")) return `more than ${bare}`;
  return figure;
}

/** "a 44% chance", "an 8% chance", "a 1% chance or less", "less than a 0.1% chance". */
function aChance(figure: string): string {
  const bare = figure.replace(/^[<>≤≥]/, "");
  const chance = `${articleFor(bare).toLowerCase()} ${bare} chance`;
  if (figure.startsWith("≤")) return `${chance} or less`;
  if (figure.startsWith("≥")) return `${chance} or more`;
  if (figure.startsWith("<")) return `less than ${chance}`;
  if (figure.startsWith(">")) return `more than ${chance}`;
  return chance;
}

const THEN = { day: "Yesterday", week: "A week ago" } as const;

export const peopleThink = {
  // The name of the news: the front page's section and the page of changes.
  title: "What people think will happen",
  // Who "people" are, for a page that does not say it in its own intro.
  who: "The chances come from people trading on Polymarket with real money.",

  // "People now give this a 44% chance."
  now: (now: string) => `People now give this ${aChance(now)}.`,
  // "Yesterday it was 16%." / "A week ago it was 16%."
  was: (was: string, window: "day" | "week") => `${THEN[window]} it was ${spoken(was)}.`,
  // For a change measured from another moment: "On Nov 27, 14:00 it was 16%."
  wasOn: (was: string, when: string) => `On ${when} it was ${spoken(was)}.`,

  // The row's sentence: "People now give this a 44% chance. Yesterday it was 16%."
  changed: (now: string, was: string, window: "day" | "week") =>
    `People now give this ${aChance(now)}. ${THEN[window]} it was ${spoken(was)}.`,
  changedSince: (now: string, was: string, when: string) =>
    `People now give this ${aChance(now)}. On ${when} it was ${spoken(was)}.`,
  // When the two figures print the same.
  unchanged: (now: string, window: "day" | "week") =>
    `People give this ${aChance(now)}, the same as ${THEN[window].toLowerCase()}.`,
  // Where a sentence does not fit (a narrow row, a caption): "44% now, 16% yesterday".
  short: (now: string, was: string, window: "day" | "week") =>
    `${now} now, ${was} ${THEN[window].toLowerCase()}`,

  // The direction in words, so it is never read from an arrow or a colour alone.
  likelier: {
    up: "More likely than before",
    down: "Less likely than before",
    flat: "No change",
  },

  // A question that has closed or been resolved: its last reading.
  last: (last: string) => `At the last reading, people gave this ${aChance(last)}.`,
};

// ---------------------------------------------------------------------------
// The front page, round 2: the sections the owner asked for after seeing the
// redesign live. Builders import these keys; the round 2 copy deck says what
// each one is for. The hero's h1 and lede, the three steps' lines, the market
// news, the margin, the questions and the close stay in `landing`.
// ---------------------------------------------------------------------------

export const home = {
  // ----- hero ---------------------------------------------------------------
  // Under the h1 (landing.headline) and the one sentence on what the site is
  // (landing.lede): the question, then the main button (t.navStart) with
  // landing.heroSecondary beside it and the age line (t.adultsConfirm).
  heroQuestion: "What do you think is going to happen?",

  // ----- a prediction in three steps ------------------------------------------
  // Each step's title and line: landing.steps(rules, chance).
  steps: {
    title: "A prediction in three steps",
    // A small caption over each panel: what the fragment is.
    panels: ["Questions", "Your pick", "Your slip"],
    // When the live questions cannot be read, the panels show a worked example
    // instead, marked once. Never an error message in a panel.
    exampleTag: "An example",
    exampleNote:
      "The live questions could not be read just now, so this is an example with made-up " +
      "figures. Reload in a minute for the real ones.",
    // The example as data, so every figure a panel prints goes through the
    // same arithmetic as a live question (lib/viz.ts). Weather on purpose:
    // nobody will take it for news about a real election or a real price.
    example: {
      stake: 100,
      category: "Weather",
      questions: [
        { question: "Will it rain in Milan tomorrow?", yes: 0.62 },
        { question: "Will it snow in Milan before January?", yes: 0.18 },
        { question: "Will tomorrow be warmer than today?", yes: 0.45 },
      ],
    },
    // A picture's spoken label in the example state: "An example. <the label>".
    exampleLabel: (label: string) => `An example. ${label}`,
  },

  // ----- the brain on gambling ------------------------------------------------
  // The explainers are not games: nothing in them is staked, spun or won. The
  // simulations builder fills in every figure from the writers' evidence
  // sheet and names its source under each one; nothing here states a number.
  // A title that makes a claim holds only while that sheet carries it.
  brain: {
    title: "The brain on gambling: how it works",
    lede:
      "Gambling products use a few things the human brain does anyway. Three of them are " +
      "taken apart here, each with the research behind it.",
    notAGame: "These are explanations. Nothing here can be staked, spun or won.",
    // The three explainers as a short list beside the one shown (the front
    // page shows one at a time on a wide screen): the list's spoken name,
    // and what each button opens.
    tabsLabel: "The three explainers",
    tabs: {
      edge: "See the house edge",
      nearMiss: "See the near miss",
      random: "See random wins",
    },
    // For any picture that tells the science more simply than the paper does.
    simplified: "This picture is simpler than the science. The guide has the full account.",
    again: "Run it again",
    source: (label: string) => `Source: ${label}`,
    figuresOpen: "Show the figures",
    figuresCaption: (title: string) => `The figures behind: ${title}`,
    // The guide the explainers are drawn from, and the paper behind each
    // picture under a short name. Every link is one of that guide's sources.
    guideHref: "/articles/how-gambling-hacks-the-brain",
    sources: {
      harrigan: {
        label: "Harrigan and Dixon, 2009, Journal of Gambling Issues",
        href: "https://doi.org/10.4309/jgi.2009.23.5",
      },
      clark: {
        label: "Clark and others, 2009, Neuron",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737/",
      },
      pisklak: {
        label: "Pisklak, Yong and Spetch, 2020, Journal of Gambling Studies",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7214505/",
      },
      james: {
        label: "James, O'Malley and Tunney, 2016, Frontiers in Psychology",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4735408/",
      },
    },

    sims: {
      // The house edge over many bets. Its arithmetic is shown in one line.
      // Amounts are money in the reader's words ("$10"), never points.
      edge: {
        kicker: "A simulation",
        title: "The house edge always arrives",
        what: "The same small edge, taken from every bet.",
        // The figures, all from one paper (sources.harrigan): three versions
        // of one video slot, by the share of the money bet that each pays
        // back; a spin about every 3 seconds, which is 1,200 an hour; and
        // the paper's own $1 a spin. The 40 players are the picture's choice.
        versions: [0.962, 0.925, 0.85],
        bets: 1200,
        stake: 1,
        secondsPerBet: 3,
        players: 40,
        intro:
          "Three versions of one video slot look the same to a player. Each pays back a " +
          "different share of the money bet.",
        choose: "Choose a version",
        version: (returns: string) => `Pays back ${returns}`,
        legend: {
          paths: "Simulated players",
          expected: "The average, by arithmetic",
          start: "Where everyone starts",
          others: "The other two versions, on average",
        },
        result: (bets: string, stake: string, loss: string) =>
          `After ${bets} bets of ${stake}, the average player is down ${loss}.`,
        arithmetic: (edge: string, bets: string, stake: string, loss: string) =>
          `House edge ${edge} × ${bets} bets × ${stake} = ${loss}`,
        ahead: (ahead: number, players: number, bets: string) =>
          ahead === 0
            ? `None of these ${players} simulated players is ahead after ${bets} bets.`
            : `${ahead} of these ${players} simulated players ${ahead === 1 ? "is" : "are"} ` +
              `ahead after ${bets} bets.`,
        everAhead: (ever: number, players: number) =>
          ever === players
            ? `All ${players} were ahead at some point on the way.`
            : `${ever} of the ${players} were ahead at some point on the way.`,
        hook:
          "Being ahead for a while is common. Over more bets, the edge catches up with " +
          "almost everyone.",
        hour: (bets: string, seconds: string) =>
          `${bets} bets is about an hour on a video slot, at a spin every ${seconds} seconds.`,
        // The one place the picture is simpler than the machine.
        model: (stake: string) =>
          `Each simulated bet wins ${stake} or loses ${stake}. A real slot pays in many sizes, ` +
          "and only its average is modelled here.",
        aheadMark: (ahead: number) => `${ahead} ahead`,
        axisBets: (bets: string) => `${bets} bets`,
        // The chart in words, for a reader who cannot see it.
        alt: (version: string, result: string, ahead: string, everAhead: string) =>
          `A chart of a slot that ${version.toLowerCase()}. ${result} ${ahead} ${everAhead}`,
        table: {
          version: "Version",
          edge: "House edge",
          average: (bets: string, stake: string) => `Average after ${bets} bets of ${stake}`,
          everAhead: (players: number) => `Ahead at some point, of ${players} simulated players`,
          ahead: (players: number, bets: string) =>
            `Ahead after ${bets} bets, of ${players} simulated players`,
          exact: (bets: string) => `Chance of being ahead after ${bets} bets, by arithmetic`,
        },
      },
      // The near miss: a field of outcomes, in the shares the cited study used.
      nearMiss: {
        kicker: "A study from 2009",
        title: "A near miss is a loss",
        what: "What a near miss pays, and how people in a study rated it.",
        // The study's own design (sources.clark): 60 spins, a win on 1 in 6,
        // a near miss on 2 in 6, a clear miss on 3 in 6. A win paid £0.50 and
        // nothing else paid. 40 volunteers rated the spins; 15 more were scanned.
        spins: { win: 10, nearMiss: 20, miss: 30 },
        winPays: 0.5,
        volunteers: 40,
        intro: (volunteers: string, spins: string) =>
          `${volunteers} volunteers each played ${spins} spins of a simple slot game. The symbol ` +
          "they needed stopped on the line, one step from it, or further away.",
        legend: { win: "Win", nearMiss: "Near miss", miss: "Clear miss" },
        where: { win: "On the line", nearMiss: "One step from the line", miss: "Further away" },
        plural: { win: "wins", nearMiss: "near misses", miss: "clear misses" },
        of: (count: string, total: string) => `${count} of ${total}`,
        nothing: "nothing",
        kind: (count: string, total: string, plural: string, paid: string) =>
          `${count} of the ${total} spins were ${plural}. Each paid ${paid}.`,
        // One spin, when a reader points at it: "Spin 14: Near miss. It paid nothing."
        cellPaid: (cell: string, paid: string) => `${cell}. It paid ${paid}.`,
        // The measured response. The paper reports each difference as a
        // test, with no averages in its text, so a row gives a direction
        // ("up", "down") and never a size.
        after: "After a near miss, compared with a clear miss",
        responses: [
          {
            what: "How pleased people said they were",
            result: "Less",
            direction: "down",
            reported: "t(39) = −2.75, p = 0.009",
          },
          {
            what: "How much they wanted to keep playing",
            result: "More",
            direction: "up",
            reported: "t(39) = 2.66, p = 0.011",
          },
          {
            what: "Activity in two brain areas that also respond to wins",
            result: "More",
            direction: "up",
            reported: "15 more volunteers, in a brain scanner",
          },
        ],
        ratingsNote:
          "The two ratings are from spins where the volunteer chose the symbol. The paper " +
          "reports each difference as a test, so the arrows show direction and not size.",
        machines:
          "Machines are built to show near misses. On one real reel, the top symbol stopped " +
          "on the line 1 time in 72. It stopped next to the line 10 times in 72.",
        debate:
          "Whether near misses make people gamble for longer is still debated. A 2020 review " +
          "found “inconsistent results and inconclusive evidence”.",
        table: {
          outcome: "Outcome",
          where: "Where the symbol stopped",
          spins: (total: string) => `Spins, of ${total}`,
          paid: "Paid",
          measure: "Measured",
          direction: "After a near miss, compared with a clear miss",
          reported: "As the paper reports it",
        },
        shares: (wins: string, nearMisses: string, misses: string, total: string) =>
          `Of ${total} spins, ${wins} win, ${nearMisses} are near misses and ${misses} are ` +
          "clear misses.",
        pays: "A near miss pays exactly what a clear miss pays: nothing.",
        cell: (index: number, kind: string) => `Spin ${index}: ${kind}`,
      },
      // Random rewards. The evidence compares wins that are common with wins
      // that are rare, both at random. It does not show that random pay holds
      // people longer than other kinds of random pay (the paper says studies
      // comparing random-ratio with variable-ratio schedules "have not shown clear differences"), so the picture is the
      // experiment's own two groups and `debate` says what is not known.
      random: {
        kicker: "An experiment from 2016",
        title: "Rare, random wins kept people gambling for longer",
        what: "Two groups, paid at random on most gambles or on few. Then the wins stopped.",
        // The experiment's design (sources.james): 122 people, wins at
        // random on 70% or 30% of gambles, then 50 gambles on which no win
        // was possible. The picture's own choices: 50 simulated gambles
        // before the wins stop, and a losing run of 5 as the thing to find.
        rates: [0.7, 0.3],
        people: 122,
        after: 50,
        before: 50,
        run: 5,
        intro: (people: string, high: string, low: string, after: string) =>
          `${people} people played a simulated slot machine that paid at random. Some were paid ` +
          `on ${high} of gambles, others on ${low}. Then, with no warning, it stopped paying ` +
          `for ${after} gambles.`,
        finding: (low: string, after: string) =>
          `The people paid on ${low} of gambles chose to gamble on more of those ${after}.`,
        reason: "A common explanation, not tested in this experiment: when wins are rare, a run of losses looks like normal play.",
        paidOn: (rate: string) => `Paid on ${rate} of gambles`,
        zones: {
          before: (gambles: string) => `${gambles} gambles while the machine pays`,
          after: (gambles: string) => `${gambles} gambles after the wins stop`,
        },
        legend: {
          win: "A win",
          loss: "No win",
          run: (run: string) => `${run} or more losses in a row`,
        },
        // The figure over each row, and its arithmetic in one line.
        runChance: (run: string) => `Chance that ${run} gambles in a row all lose`,
        oneIn: (times: string) => `1 in ${times}`,
        arithmetic: (lose: string, run: number, chance: string) =>
          `${Array.from({ length: run }, () => lose).join(" × ")} = ${chance}`,
        measured: {
          label: "In the experiment",
          high: "Stopped gambling sooner",
          low: "Kept gambling for longer",
        },
        // One row in words, for a reader who cannot see it.
        alt: (paidOn: string, wins: string, before: string, runs: number, run: string, after: string) =>
          `${paidOn}: ${wins} wins in ${before} simulated gambles, with ` +
          (runs === 0
            ? `no run of ${run} or more losses`
            : runs === 1
              ? `1 run of ${run} or more losses`
              : `${runs} runs of ${run} or more losses`) +
          `. Then ${after} gambles with no win.`,
        simulated:
          "The dots are a simulation of the experiment's design, not its data. The paper " +
          "gives its group averages only as a chart.",
        debate:
          "Whether random pay holds people longer than other kinds of random pay is less clear. " +
          "Studies comparing random-ratio with variable-ratio schedules “have not shown clear differences”, the same authors write.",
        table: {
          group: "Group",
          lose: "Chance that one gamble loses",
          run: (run: string) => `Chance that ${run} in a row all lose`,
          oneIn: "About 1 time in",
          runs: (run: string, before: string) =>
            `Runs of ${run} or more losses in the ${before} simulated gambles`,
          measured: "In the experiment, after the wins stopped",
        },
      },
      // Optional fourth: a "win" smaller than the stake.
      lossWin: {
        title: "A win that is a loss",
        what: "A spin that pays back less than it cost.",
        legend: { staked: "Staked", returned: "Returned" },
        result: (staked: string, returned: string, lost: string) =>
          `This spin returns ${returned} on a stake of ${staked}. The player is down ${lost}.`,
      },
    },

    // The four new guides, beside the explainers. Each guide's own title and
    // one-line takeaway come from the guide; this introduces the set.
    guidesTitle: "Guides about gambling, with sources",
    guidesIntro:
      "Four guides: what gambling costs, how it works on the brain, why so much now works " +
      "like gambling, and what researchers in Canada found when a bottle refund became a lottery.",
    guideCta: "Read the guide",
    // The order the four are listed in (their slugs under /articles): what it
    // costs, how it works on the brain, where else it turns up, the Canadian
    // test. A guide of the same topic that is not named here follows them.
    guideOrder: [
      "why-gambling-is-bad",
      "how-gambling-hacks-the-brain",
      "why-everything-is-gambling",
      "bottle-deposit-lottery-canada",
    ],
  },

  // ----- stop gambling ----------------------------------------------------------
  // Five short lines, set large: each is true, none shames, and the last is
  // the way out. `more` is one plain sentence under a line, where there is room.
  stop: {
    label: "Stop gambling",
    // "5 things to know before the next bet": the count is the lines' own.
    title: (count: number) => `${count} things to know before the next bet`,
    lines: [
      {
        line: "The house always takes its cut.",
        more:
          "Every bet is priced so the operator keeps a share. Over time, that share is what " +
          "players lose.",
      },
      {
        line: "A near miss is a loss.",
        more: "It pays the same as any other loss: nothing. It only looks closer.",
      },
      {
        line: "Winning it back is a wish, not a plan.",
        more: "The next bet carries the same edge as the last. A loss does not make a win due.",
      },
      {
        line: "Getting hooked is not weakness.",
        more:
          "Many gambling products are designed to keep people playing. Getting caught says " +
          "nothing about your character.",
      },
      {
        line: "You can stop, and you do not have to do it alone.",
        more: "Free, confidential help is run by people who do this every day.",
      },
    ],
    helpCta: "Get free help",
    helpHref: "/help",
    guideCta: "Read how to stop gambling",
    guide: "how-to-stop-gambling",
  },

  // ----- this month's ranking -----------------------------------------------------
  // Over the Standings table: what the rank counts, in one sentence.
  ranking: {
    title: "This month's ranking",
    counts:
      "The rank counts the points each player gained on predictions settled this month, " +
      "and how much they staked to gain them.",
    note: "Nobody is named, and there are no prizes.",
    // Under the table on a phone or a tablet, when more than five are ranked
    // (the front page lists five there, so the section keeps to its screen).
    firstFive: "A small screen shows the first five.",
  },

  // ----- the ask ------------------------------------------------------------------
  // Inside the page, never a pop-up: near the end of the front page, at the
  // end of a guide and after a confirmed prediction (the compact lines).
  ask: {
    title: "Do you like what we do?",
    body:
      `${APP_NAME} is free, has no adverts and takes no money from gambling companies. ` +
      "It is kept going by one person, and by people like you.",
    // The three things a coffee keeps true, set as a list under the heading.
    reasons: [
      "You keep a free place to predict that will never sell you a bet.",
      "You keep it free of adverts and of money from betting companies.",
      "You pay for the servers that read the live market chances every minute.",
      "You help someone who wants the thrill of calling it, without the gambling.",
    ],
    donateLead: "Every coffee keeps Middlemost free for everyone. Thank you.",
    // The share button, where the browser can share; otherwise the copy button.
    share: "Tell others about us",
    copy: "Copy the link",
    // Said quietly beside the button, and announced to a screen reader.
    shared: "Thank you for telling others.",
    copied: "Link copied. Paste it in a message to share it.",
    copyFailed: "The link could not be copied. Copy the address from your browser's bar instead.",
    // What a share carries, with the site's address.
    shareTitle: `${APP_NAME}: we love predicting, we hate gambling`,
    shareText: "Predict real questions with free points that can never be cashed out.",
    // The donation: shown only when DONATE_URL is set.
    donate: DONATE_LABEL,
    donatePays: DONATE_PAYS,
    donateNote: "Opens Stripe's secure payment page.",
    // The compact variant: one line, then the same two buttons.
    compactLine: "Tell others about us, or buy me a coffee.",
    compactLineShareOnly: "Tell others about us.",
  },

  // ----- about me -------------------------------------------------------------------
  // The owner's words, in the first person, from the facts they gave and
  // nothing else. Clouds and cycling are one light touch.
  // ----- the words on this site, explained --------------------------------
  terms: {
    title: "The words, explained",
    lede: "Six words you will see everywhere on Middlemost, each with an example.",
    items: [
      {
        term: "Question",
        meaning: "Something real that has not happened yet, with a yes or no answer.",
        example: "Will Bitcoin dip to $55,000 in November?",
      },
      {
        term: "Chance",
        meaning: "How likely people trading on a real market think yes is, out of 100.",
        example: "62% means they expect yes about 62 times in 100.",
      },
      {
        term: "Points",
        meaning: "What you predict with. You get 1,000 free and 200 more each day. They can never be bought for an edge or cashed out.",
        example: "Points have no money value at all.",
      },
      {
        term: "Pick",
        meaning: "Your answer to one question: yes or no.",
        example: "Yes at 62%.",
      },
      {
        term: "Slip",
        meaning: "Your picks together with the points you put on them. Up to 5 picks, and every one must be right for the slip to pay.",
        example: "2 picks, 100 points.",
      },
      {
        term: "Pays",
        meaning: "What a slip gives back if it is right: the points times 1 divided by the chance. Nothing is taken off.",
        example: "100 points on 62% pays 161.",
      },
    ],
  },

  about: {
    title: "About me",
    name: "Sina Dehesh",
    photoAlt: "Sina Dehesh in sunglasses, both fists raised, under a blue sky with big white clouds.",
    body: [
      "I'm Sina Dehesh, a behavioural scientist based in Milan.",
      "In 2018 I was a volunteer researcher at the Salami Rehabilitation Center in Shiraz, " +
        "Iran. From January to September I worked with people in treatment for " +
        "methamphetamine and heroin addiction, and carried out 200 interviews.",
      "That is why I care about addiction. I see betting on everything as a new kind of " +
        `addiction, so I built ${APP_NAME} to keep the predicting and leave the gambling out.`,
      "Why I love predicting: it is a skill you can train. Chicken sexers learn to tell a " +
        "day-old chick's sex at a glance, not from a rule but from thousands of tries, each " +
        "followed by the right answer. Predicting works the same way. You say a number, the world " +
        "answers, and slowly your fast gut and your slow reasoning learn to agree. That is how " +
        "I got better at seeing how complicated things really work, and why I wanted a place to " +
        "practise it without money on the line.",
      "I also love clouds and cycling. One of the two became an app.",
      "I am open to work. If you would like to work with me, write to me through sinadehesh.com.",
    ],
    readGuide: "Read the guide: what chicken sexers teach us about predicting",
    readGuideHref: "/articles/chicken-sexing-and-thinking-fast-and-slow",
    linksTitle: "More of my work",
    linksIntro: "Two Android app locks that teach you something instead of saying no, and my website.",
    links: [
      {
        label: "ShroomLock",
        note: "Name a mushroom before a distracting app opens.",
        href: "https://play.google.com/store/apps/details?id=com.shroomlock.app",
      },
      {
        label: "CloudLock",
        note: "The same idea, with clouds.",
        href: "https://play.google.com/store/apps/details?id=com.cloudlock.app",
      },
      {
        label: "sinadehesh.com",
        note: "My website.",
        href: "https://sinadehesh.com",
      },
    ],
  },
};

/**
 * The four round 2 guides as a group of their own, if the guides index gives
 * them one (the three topics in `articlesPage.topics` stay as they are).
 */
export const gamblingGuides = {
  title: "What gambling does",
  blurb: "What it costs, how it works on the brain, and where else it now turns up.",
};
