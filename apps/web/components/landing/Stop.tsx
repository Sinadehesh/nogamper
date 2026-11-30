import { ConcentrationBars, OddsByTypeBars, ProblemShareField } from "@/components/viz";
import { home } from "@/lib/content";
import { getEditorial } from "@/lib/server/editorial";

import { TWO_SCREENS } from "./figures";

/**
 * Stop gambling: five short lines set large, each true and none shaming, each
 * with the sentence that says why. The last is the way out, and the way to
 * help stands with it: one plain button, one click from free help.
 *
 * Two screens as two groups: the lines, then the guides' figures, each with
 * its source, and the guide to stopping. The groups are set by this page's
 * stylesheet as the kit's .g2 sets them, from a tablet up; on a phone the two
 * screens are one column that runs through (the five lines with their reasons
 * are longer than a phone's first screen, which .g2 would not allow). Nothing
 * here states a number of its own: the figures bring theirs, and their
 * sources, with them (components/viz/StopFigures). A laptop shows the three
 * side by side; a smaller screen has room for two, a phone for one.
 */
export function Stop() {
  const stop = home.stop;
  const last = stop.lines.length - 1;
  // The guide to stopping, while it exists.
  const guide = getEditorial(stop.guide) ? `/articles/${stop.guide}` : null;

  return (
    <section className="section lp-stop" id="stop" aria-labelledby="stop-h" style={TWO_SCREENS}>
      <div className="wrap">
        <div className="group lp-stop__say">
          <div className="lp-stop__head">
            <p className="lp-stop__label">{stop.label}</p>
            <h2 id="stop-h">{stop.title(stop.lines.length)}</h2>
          </div>
          <ol className="lp-stoplist">
            {stop.lines.map((item, index) => (
              <li key={item.line} className="lp-stopline" data-way={index === last ? "" : undefined}>
                <p className="lp-stopline__line">{item.line}</p>
                <div className="lp-stopline__more">
                  <p>{item.more}</p>
                  {/* The way to help: plain, and one click away. */}
                  {index === last ? (
                    <a className="btn btn--secondary" href={stop.helpHref}>
                      {stop.helpCta}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="group lp-stop__proof">
          {/* The section's visual: drawn figures, each a piece with its own
              lines (the kit's marks for both: data-visual, .ui). */}
          <div className="lp-stop__figs" data-visual="">
            <div className="card ui lp-stop__fig">
              <ProblemShareField />
            </div>
            <div className="card ui lp-stop__fig">
              <ConcentrationBars />
            </div>
            <div className="card ui lp-stop__fig">
              <OddsByTypeBars />
            </div>
          </div>
          {guide ? (
            <p className="lp-stop__guide">
              <a className="link" href={guide}>
                {stop.guideCta}
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
