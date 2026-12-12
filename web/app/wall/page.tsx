import type { Metadata } from "next";
import { WallScreen } from "./WallScreen";

export const metadata: Metadata = { title: "Perete · REFREN Loop" };

export default function WallPage() {
  return <WallScreen />;
}
