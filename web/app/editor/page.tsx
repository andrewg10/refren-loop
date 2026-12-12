import type { Metadata } from "next";
import { EditorScreen } from "./EditorScreen";

export const metadata: Metadata = { title: "Editor · REFREN Loop" };

export default function EditorPage() {
  return <EditorScreen />;
}
