import { BrainSims, type SimName } from "@/components/sims";
import { home } from "@/lib/content";

import type { BrainGuide } from "./guides";
import { TWO_SCREENS } from "./figures";

const SIMS: SimName[] = ["edge", "nearMiss", "random"];

// Without scripts nothing can choose an explainer, so all three show, one
// under the other, and the list of buttons that would choose steps aside.
const NO_SCRIPT =
  ".lp-tabs{display:none}.lp-plates{row-gap:24px}" +
  ".lp-plates>[role=tabpanel],.lp-plates>[role=tabpanel][hidden]{grid-area:auto;visibility:visible}";

/** The guides as a list: each a title that is its link, and its takeaway. */
function GuideList({ guides, className }: { guides: BrainGuide[]; className: string }) {
  return (
    <ul className={className}>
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
 * three explainers to choose from and, on a wide screen, the four guides; on
 * the right the explainer chosen, in a frame that never changes size. The
 * three plates lie in one grid cell and the kit's own tabs (system.js) show
 * one, so the section is the same height whichever is open. On a phone there
 * is nothing to choose: the three follow one another.
 *
 * The plates are the simulations builder's (components/sims), each asked for
 * alone; they explain a trick and cannot be played, which the note says once.
 */
export function Brain({ guides }: { guides: BrainGuide[] }) {
  const brain = home.brain;
  return (
    <section className="section lp-brain" id="brain" aria-labelledby="brain-h" style={TWO_SCREENS}>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NO_SCRIPT }} />
      </noscript>
      <div className="wrap grid grid--top lp-brain__grid">
        <div className="span-5 lp-brain__rail">
          <div className="lp-brain__head">
            <h2 id="brain-h">{brain.title}</h2>
            <p className="t-lead">{brain.lede}</p>
          </div>
          <p className="lp-brain__note">{brain.notAGame}</p>
          <div className="lp-tabs" role="tablist" aria-label={brain.tabsLabel}>
            {SIMS.map((name, index) => (
              <button
                key={name}
                type="button"
                role="tab"
                className="lp-tab"
                id={`brain-tab-${name}`}
                aria-controls={`brain-panel-${name}`}
                aria-selected={index === 0}
                tabIndex={index === 0 ? 0 : -1}
                suppressHydrationWarning
              >
                <span className="lp-tab__n" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="lp-tab__words">
                  <span className="lp-tab__label">{brain.tabs[name]}</span>
                  <span className="lp-tab__kind">{brain.sims[name].kicker}</span>
                </span>
              </button>
            ))}
          </div>
          {guides.length ? (
            <div className="lp-brain__guides">
              <h3 className="t-label">{brain.guidesTitle}</h3>
              <GuideList guides={guides} className="lp-guides lp-guides--rail" />
            </div>
          ) : null}
        </div>
        <div className="span-6 start-7 lp-plates">
          {SIMS.map((name, index) => (
            <div
              key={name}
              role="tabpanel"
              className="lp-plates__one"
              id={`brain-panel-${name}`}
              aria-labelledby={`brain-tab-${name}`}
              hidden={index !== 0}
              suppressHydrationWarning
            >
              <BrainSims only={name} note={false} headingLevel={3} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The four guides as a section of their own, for the screens where the
 * explainers leave them no room at the left (anything narrower than a
 * laptop): there they follow the explainers. The stylesheet shows this
 * section or the list in the explainers' rail, never both.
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
