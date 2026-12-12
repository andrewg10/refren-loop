import type { Metadata } from "next";
import { LiveScreen } from "./LiveScreen";

export const metadata: Metadata = { title: "Consolă live · REFREN Loop" };

export default function LivePage() {
  return <LiveScreen />;
}
