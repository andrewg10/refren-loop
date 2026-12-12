"use client";
import { useRefrenState } from "@/lib/useRefrenState";
import { useDemoPhase } from "@/lib/useDemoPhase";
import { ResultsView } from "./ResultsView";

// /results = același ecran pe care peretele îl arată singur în fazele learning și batch2.
export function ResultsScreen() {
  return <ResultsView state={useDemoPhase(useRefrenState())} />;
}
