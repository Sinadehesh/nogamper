"use client";

import { useState } from "react";

import type { SpinKind } from "@/lib/sims";

import { NearMissView } from "./NearMissView";
import { useSeen } from "./useSeen";

/** The field of spins, live: point at a spin, or pick out one kind of outcome. */
export default function NearMissSim() {
  const [kind, setKind] = useState<SpinKind | null>(null);
  const [pointed, setPointed] = useState<number | null>(null);
  const [pic, motion] = useSeen<HTMLDivElement>();
  return (
    <NearMissView
      kind={kind}
      pointed={pointed}
      onKind={(next) => setKind((now) => (now === next ? null : next))}
      onPoint={setPointed}
      picRef={pic}
      motion={motion}
    />
  );
}
