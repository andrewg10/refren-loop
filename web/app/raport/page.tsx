import type { Metadata } from "next";
import { RaportScreen } from "./RaportScreen";

export const metadata: Metadata = { title: "Raport · REFREN Loop" };

export default function RaportPage() {
  return <RaportScreen />;
}
