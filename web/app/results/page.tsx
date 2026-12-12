import type { Metadata } from "next";
import { ResultsScreen } from "./ResultsScreen";

export const metadata: Metadata = { title: "Rezultate · REFREN Loop" };

export default function ResultsPage() {
  // data-projector: fără zoom-ul de desktop, textul de proiector rămâne ≥28px (globals.css)
  return <div data-projector className="contents"><ResultsScreen /></div>;
}
