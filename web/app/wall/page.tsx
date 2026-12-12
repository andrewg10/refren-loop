import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { WallScreen } from "./WallScreen";

export const metadata: Metadata = { title: "Perete · REFREN Loop" };

export default function WallPage() {
  // data-projector: fără zoom-ul de desktop, textul de proiector rămâne ≥28px (globals.css)
  return <AppShell active="/wall"><div data-projector className="contents"><WallScreen /></div></AppShell>;
}
