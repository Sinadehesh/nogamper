import { BrainSims, type SimName } from "@/components/sims";
import { home } from "@/lib/content";

import { BrainTabs } from "./BrainTabs";
import type { BrainGuide } from "./guides";
import { TWO_SCREENS } from "./figures";

const SIMS: SimName[] = ["edge", "nearMiss", "random"];

// Without scripts nothing can choose an explainer, so all three show, one
// under the other, and the list of buttons that would choose steps aside.
const NO_SCRIPT =
  ".lp-tabs{display:none}.lp-plates{row-gap:24px}" + ".lp-plates>.lp-plates__one{grid-area:auto;visibility:visible}";

/** The guides as a list: each a title that is its link, and its takeaway. */
function GuideList({
  guides,
  className,
  labelledBy,
}: {
  guides: BrainGuide[];
  className: string;
  /** The line that names the list, where it is not a heading. */
  labelledBy?: string;
}) {
  return (
    <ul className={className} aria-labelledby={labelledBy}>
      {guides.map((guide) => (
        <li key={guide.href}>
          <a className="lp-guide" href={guide.href}>
            <span className="lp-guide__title">{guide.title}</span>
            <span className="lp-guide__take">{guide.takeaway}</span>
            <span className="lp-guide__go">{home.brain.guideCta}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The brain on gambling (the kit's tabs-tour): on the left the words, the
 * three explainers to choose from and, a screen further down, the four
 * guides; on the right the explainer chosen, in a frame that never changes
 * size. The buttons (BrainTabs) keep which one is chosen, and the stylesheet
 * shows the plate that goes with it (landing.css says why not the hidden
 * attribute): the three lie in one grid cell, so the frame is as tall as the
 * tallest and the section the same height whichever is open. Narrower than a
 * laptop, the words and the choice stand over the plate; on a phone there is
 * nothing to choose and the three follow one another.
 *
 * The plates are the simulations builder's (components/sims), each asked for
 * alone; they explain a trick and cannot be played, which the note says once.
 *
 * The guides are in the page twice, here and as a section of their own
 * (BrainGuides): the stylesheet shows one of the two, whichever the screen
 * has room for.
 */
export function Brain({ guides }: { guides: BrainGuide[] }) {
  const brain = home.brain;
  return (
    <section className="section lp-brain" id="brain" aria-labelledby="brain-h" style={TWO_SCREENS}>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NO_SCRIPT }} />
      </noscript>
      <div className="wrap grid grid--top lp-brain__grid">
        <div className="span-5 lp-brain__top">
          <div className="lp-brain__head">
            <h2 id="brain-h">{brain.title}</h2>
            <p className="t-lead">{brain.lede}</p>
          </div>
          <BrainTabs
            label={brain.tabsLabel}
            tabs={SIMS.map((name) => ({ name, label: brain.tabs[name], kind: brain.sims[name].kicker }))}
          />
          <p className="lp-brain__note">{brain.notAGame}</p>
        </div>
        {/* The section's visual: three drawn explainers, each a piece of UI with
            its own lines (the kit's marks for both: data-visual, .ui). */}
        <div className="span-6 start-7 lp-plates" data-visual="">
          {/* The explainers' titles are a level under this line, which names the three. */}
          <h3 className="sr-only">{brain.tabsLabel}</h3>
          {SIMS.map((name) => (
            <div
              key={name}
              role="tabpanel"
              className="lp-plates__one ui"
              id={`brain-panel-${name}`}
              data-sim={name}
              aria-labelledby={`brain-tab-${name}`}
            >
              <BrainSims only={name} note={false} headingLevel={4} />
            </div>
          ))}
        </div>
        {guides.length ? (
          <div className="span-5 lp-brain__guides">
            <p className="t-label" id="brain-guides-label">
              {brain.guidesTitle}
            </p>
            <GuideList guides={guides} className="lp-guides lp-guides--rail" labelledBy="brain-guides-label" />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * The four guides as a section of their own, for the screens where the
 * explainers leave them no room (a small laptop, a tablet held sideways, a
 * phone): there they follow the explainers. The stylesheet shows this
 * section or the list beside the explainers, never both.
 */
export function BrainGuides({ guides }: { guides: BrainGuide[] }) {
  const brain = home.brain;
  if (!guides.length) return null;
  return (
    <section className="section lp-guidesec" id="guides" aria-labelledby="guides-h">
      <div className="wrap">
        <div className="grid grid--top lp-head">
          <h2 id="guides-h" className="span-5">
            {brain.guidesTitle}
          </h2>
          <p className="t-lead span-6 start-7">{brain.guidesIntro}</p>
        </div>
        <GuideList guides={guides} className="lp-guides lp-guides--cards" />
      </div>
    </section>
  );
}
