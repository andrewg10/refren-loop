// Tipuri 1:1 cu contract/CONTRACT.md. Nu redenumi chei (regula din contract).
export type Phase = "idle" | "rendering" | "voting" | "learning" | "batch2";
export type ClipFormat = "pov_text" | "lyric_slideshow" | "fan_edit" | "song_when";
export type ClipStatus = "queued" | "rendering" | "ready" | "failed";

export interface Song { id: string; title: string; artist: string; duration_s: number }
export interface Hook { id: string; song_id: string; start_s: number; end_s: number; score: number; reason_ro: string }
export interface Clip {
  id: string; hook_id: string; batch: 1 | 2; format: ClipFormat; moment_ro: string;
  video_url: string; status: ClipStatus; votes: number;
}
export interface Learning { batch: number; ranked_clip_ids: string[]; text_ro: string }
export interface RefrenState {
  phase: Phase; run_id?: string; captions?: boolean; vote_url: string; song: Song; hooks: Hook[]; clips: Clip[]; learnings: Learning[];
}

// captions: false (implicit pe worker) = textul AI NU e ars în video => îl punem noi peste.
// Lipsă (worker vechi) = considerăm că e ars, ca să nu apară de două ori.
export const overlayText = (state: RefrenState) => state.captions === false;

export const FORMAT_RO: Record<ClipFormat, string> = {
  pov_text: "POV",
  lyric_slideshow: "Versuri",
  fan_edit: "Fan edit",
  song_when: "Piesa când…",
};

// Ordinea hook-urilor din state => A / B / C (aceleași culori ca pe perete).
export const HOOK_TOKENS = [
  { letter: "A", color: "var(--hook-a)" },
  { letter: "B", color: "var(--hook-b)" },
  { letter: "C", color: "var(--hook-c)" },
] as const;

export function hookToken(state: RefrenState, hookId: string) {
  const i = state.hooks.findIndex((h) => h.id === hookId);
  return HOOK_TOKENS[(i < 0 ? 0 : i) % HOOK_TOKENS.length];
}

export function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}
