import { viz } from "@/lib/copy";

import { BarCompare } from "./BarCompare";
import { HundredField } from "./HundredField";

/*
 * Three figures from the guides, each sourced, ready to mount in the front
 * page's "stop gambling" block (the front-page builder places them; this file
 * only draws them). Each is a `<figure>` that stands alone and is 100% of its
 * container wide, so it can sit in a grid cell or a column.
 *
 *   import { ProblemShareField, ConcentrationBars, OddsByTypeBars } from "@/components/viz";
 *
 * Wrap each in a panel (`.card`, or any element that sets `--viz-ground` to
 * the surface it stands on).
 */

/** "About 16 in 100": the share of users of online casino games or slots with problematic gambling (15.8%). */
export function ProblemShareField({ className }: { className?: string }) {
  const words = viz.stopShare;
  return (
    <HundredField
      className={className}
      title={words.title}
      count={15.8}
      what={words.what}
      who={words.who}
      source={{ label: words.source, href: words.href }}
    />
  );
}

/** Who loses most of the money: the top 1% and top 10% of customers, and the rest. */
export function ConcentrationBars({ className }: { className?: string }) {
  const words = viz.stopConcentration;
  return (
    <BarCompare
      className={className}
      title={words.title}
      unit={words.unit}
      kind="share"
      items={[
        { label: words.top1, value: 36.4, printed: "36.4%" },
        { label: words.top10, value: 79.1, printed: "79.1%" },
        { label: words.rest, value: 20.9, printed: "20.9%" },
      ]}
      source={{ label: words.source, href: words.href }}
    />
  );
}

/** Which kinds of gambling go with the highest odds of problem gambling. */
export function OddsByTypeBars({ className }: { className?: string }) {
  const words = viz.stopOdds;
  return (
    <BarCompare
      className={className}
      title={words.title}
      unit={words.unit}
      kind="times"
      items={[
        { label: words.online, value: 7.59, printed: "7.59 times" },
        { label: words.slots, value: 7.2, printed: "7.20 times" },
        { label: words.sports, value: 3.9, printed: "3.90 times" },
        { label: words.lottery, value: 1.36, printed: "1.36 times" },
      ]}
      source={{ label: words.source, href: words.href }}
    />
  );
}
