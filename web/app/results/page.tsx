import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { ResultsScreen } from "./ResultsScreen";

export const metadata: Metadata = { title: "Rezultate · REFREN Loop" };

export default function ResultsPage() {
  // data-projector: fără zoom-ul de desktop, textul de proiector rămâne ≥28px (globals.css)
  return <AppShell active="/results"><div data-projector className="contents"><ResultsScreen /></div></AppShell>;
}
