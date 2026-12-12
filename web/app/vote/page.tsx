import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { VoteScreen } from "./VoteScreen";

export const metadata: Metadata = { title: "Votează · REFREN Loop" };

export default function VotePage() {
  return <AppShell active="/vote"><VoteScreen /></AppShell>;
}
