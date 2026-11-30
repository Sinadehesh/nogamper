"use client";

import { useMemo, useState } from "react";

import { edgeData, EdgeView } from "./EdgeView";
import { useSeen } from "./useSeen";

/** The house edge, live: choose a version, or draw another run of the same one. */
export default function EdgeSim() {
  const [version, setVersion] = useState(0);
  const [run, setRun] = useState(0);
  const data = useMemo(() => edgeData(run), [run]);
  const [pic, motion] = useSeen<HTMLDivElement>();
  return (
    <EdgeView
      data={data}
      version={version}
      onVersion={setVersion}
      onAgain={() => setRun((now) => now + 1)}
      picRef={pic}
      motion={motion}
    />
  );
}
