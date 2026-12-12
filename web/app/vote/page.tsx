import type { Metadata } from "next";
import { VoteScreen } from "./VoteScreen";

export const metadata: Metadata = { title: "Votează · REFREN Loop" };

export default function VotePage() {
  return <VoteScreen />;
}
