"use client";
import { useEffect, useState } from "react";
import type { RefrenState } from "./contract";
import { phaseFromUrl } from "./results";

/** Starea live + faza forțată din URL (?faza=…) pentru repetiție fără worker. */
export function useDemoPhase(state: RefrenState): RefrenState {
  const [forced, setForced] = useState<RefrenState["phase"] | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL-ul se citește o dată, după hidratare
    setForced(phaseFromUrl());
  }, []);
  return forced ? { ...state, phase: forced } : state;
}
