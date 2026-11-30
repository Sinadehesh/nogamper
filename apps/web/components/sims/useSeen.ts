"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * A picture draws in once, when a quarter of it is on screen: "armed" until
 * then, "seen" after. Only the live explainers use it, so a page without
 * JavaScript shows every picture complete; the stylesheet ignores both
 * states when a reader asks for less motion.
 */
export function useSeen<T extends Element>(): [RefObject<T | null>, "armed" | "seen"] {
  const ref = useRef<T | null>(null);
  const [state, setState] = useState<"armed" | "seen">("armed");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setState("seen");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setState("seen");
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, state];
}
