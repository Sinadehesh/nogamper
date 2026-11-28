import { useId } from "react";

import { home } from "@/lib/content";

import { edgeData, EdgeView } from "./EdgeView";
import { Live } from "./Live";
import { NearMissView } from "./NearMissView";
import { cx, Plate, type Level } from "./parts";
import { randomData, RandomView } from "./RandomView";

/** The three explainers, in the order they are numbered. */
export type SimName = "edge" | "nearMiss" | "random";

const ORDER: SimName[] = ["edge", "nearMiss", "random"];

/**
 * "The brain on gambling": three explainers, each one idea, each drawn from
 * a figure in the guide of the same name and its sources. They explain a
 * trick; none of them can be played. The server draws every one at rest, so
 * the section reads without JavaScript, and each becomes interactive when a
 * reader scrolls near it (Live).
 *
 * The component brings no section heading of its own: the page that mounts
 * it gives the h2 (home.brain.title) and the lede. `headingLevel` is the
 * level of each explainer's title, 3 under an h2. `only` shows some of the
 * three (each keeps its number), for a page that sets them in separate
 * blocks; `note` is the line that says none of this can be played, and
 * should show once on a page.
 */
export function BrainSims({
  headingLevel = 3,
  only,
  note = true,
  className,
}: {
  headingLevel?: Level;
  only?: SimName | SimName[];
  note?: boolean;
  className?: string;
}) {
  const id = useId();
  const { sims, sources } = home.brain;
  const shown = only ? ORDER.filter((name) => (Array.isArray(only) ? only.includes(name) : only === name)) : ORDER;
  return (
    <div className={cx("sm", className)}>
      {note ? <p className="sm-note">{home.brain.notAGame}</p> : null}
      <ol className="sm-list" role="list">
        {shown.map((name) => {
          const index = ORDER.indexOf(name) + 1;
          if (name === "edge") {
            return (
              <Plate
                key={name}
                index={index}
                id={`${id}-edge`}
                level={headingLevel}
                layout="split"
                kicker={sims.edge.kicker}
                title={sims.edge.title}
                what={sims.edge.what}
                sources={[sources.harrigan]}
              >
                <Live kind="edge">
                  <EdgeView data={edgeData(0)} version={0} />
                </Live>
              </Plate>
            );
          }
          if (name === "nearMiss") {
            return (
              <Plate
                key={name}
                index={index}
                id={`${id}-near`}
                level={headingLevel}
                layout="split"
                kicker={sims.nearMiss.kicker}
                title={sims.nearMiss.title}
                what={sims.nearMiss.what}
                sources={[sources.clark, sources.harrigan, sources.pisklak]}
              >
                <Live kind="nearMiss">
                  <NearMissView kind={null} pointed={null} />
                </Live>
              </Plate>
            );
          }
          return (
            <Plate
              key={name}
              index={index}
              id={`${id}-random`}
              level={headingLevel}
              layout="wide"
              kicker={sims.random.kicker}
              title={sims.random.title}
              what={sims.random.what}
              sources={[sources.james]}
            >
              <Live kind="random">
                <RandomView data={randomData(0)} />
              </Live>
            </Plate>
          );
        })}
      </ol>
    </div>
  );
}
