import type { Metadata } from "next";
import { ResultsScreen } from "./ResultsScreen";

export const metadata: Metadata = { title: "Rezultate · REFREN Loop" };

export default function ResultsPage() {
  return <ResultsScreen />;
}
