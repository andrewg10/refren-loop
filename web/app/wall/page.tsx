import type { Metadata } from "next";
import { WallScreen } from "./WallScreen";

export const metadata: Metadata = { title: "Perete · REFREN Loop" };

export default function WallPage() {
  // data-projector: fără zoom-ul de desktop, textul de proiector rămâne ≥28px (globals.css)
  return <div data-projector className="contents"><WallScreen /></div>;
}
