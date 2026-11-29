import { ConcentrationBars, ProblemShareField } from "@/components/viz";
import { home } from "@/lib/content";
import { getEditorial } from "@/lib/server/editorial";

/**
 * Stop gambling: five short lines set large, each true and none shaming, the
 * last of them the way out. Then two of the guides' figures, each with its
 * source, and the way to help, plain, beside them.
 *
 * Two screens as two groups (the kit's .g2): the lines, then the figures
 * and the help. Nothing here states a number of its own: the figures bring
 * theirs, and their sources, with them (components/viz/StopFigures).
 */
export function Stop() {
  const stop = home.stop;
  const last = stop.lines.length - 1;
  const way = stop.lines[last];
  // The guide to stopping, while it exists.
  const guide = getEditorial(stop.guide) ? `/articles/${stop.guide}` : null;

  return (
    <section className="section g2 lp-stop" id="stop" aria-labelledby="stop-h">
      <div className="wrap">
        <div className="group lp-stop__say">
          <div className="lp-stop__head">
            <p className="t-label lp-stop__label">{stop.label}</p>
            <h2 id="stop-h">{stop.title}</h2>
          </div>
          <ol className="lp-stoplist">
            {stop.lines.map((item, index) => (
              <li key={item.line} className="lp-stopline" data-way={index === last ? "" : undefined}>
                <span className="lp-stopline__n" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="lp-stopline__line">{item.line}</p>
                <p className="lp-stopline__more">{item.more}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="group lp-stop__proof">
          <div className="lp-stop__figs">
            <div className="card lp-stop__fig">
              <ProblemShareField />
            </div>
            <div className="card lp-stop__fig">
              <ConcentrationBars />
            </div>
          </div>
          {/* The way to help: plain, and one click away. */}
          <div className="lp-stop__help">
            <p className="lp-stop__way">{way?.line}</p>
            <div className="btn-row">
              <a className="btn btn--secondary" href={stop.helpHref}>
                {stop.helpCta}
              </a>
              {guide ? (
                <a className="link" href={guide}>
                  {stop.guideCta}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
