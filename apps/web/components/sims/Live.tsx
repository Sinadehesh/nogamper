"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

/**
 * Makes an explainer interactive when a reader gets near it, and not before:
 * the section sits far down the front page, so its code is fetched only when
 * the plate comes within a screen of the window. Until then (and without
 * JavaScript, always) the plate shows `children`, the same picture at rest
 * as the server drew it.
 */

const parts = {
  edge: () => import("./EdgeSim"),
  nearMiss: () => import("./NearMissSim"),
  random: () => import("./RandomSim"),
};

export type LiveKind = keyof typeof parts;

export function Live({ kind, children }: { kind: LiveKind; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [Part, setPart] = useState<ComponentType | null>(null);

  useEffect(() => {
    // The wrapper itself has no box (display: contents), so watch the plate.
    const plate = ref.current?.parentElement;
    if (!plate || typeof IntersectionObserver === "undefined") return;
    let stopped = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        // If the code cannot be fetched, the plate keeps the picture at rest.
        parts[kind]()
          .then((module) => {
            if (!stopped) setPart(() => module.default);
          })
          .catch(() => undefined);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(plate);
    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, [kind]);

  return (
    <div ref={ref} className="sm-live">
      {Part ? <Part /> : children}
    </div>
  );
}
