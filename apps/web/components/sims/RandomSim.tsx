"use client";

import { useMemo, useState } from "react";

import { randomData, RandomView } from "./RandomView";
import { useSeen } from "./useSeen";

/** The two rows of gambles, live: draw another pair with the next seed. */
export default function RandomSim() {
  const [run, setRun] = useState(0);
  const data = useMemo(() => randomData(run), [run]);
  const [pic, motion] = useSeen<HTMLDivElement>();
  return <RandomView data={data} onAgain={() => setRun((now) => now + 1)} picRef={pic} motion={motion} />;
}
