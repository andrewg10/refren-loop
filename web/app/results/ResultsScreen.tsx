"use client";
import { isLoading, useRefrenState } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useDemoPhase } from "@/lib/useDemoPhase";
import { ResultsView } from "./ResultsView";

// /results = același ecran pe care peretele îl arată singur în fazele learning și batch2.
export function ResultsScreen() {
  const state = useDemoPhase(useRefrenState());
  if (isLoading(state)) return <LoadingScreen />;
  return <ResultsView state={state} />;
}
