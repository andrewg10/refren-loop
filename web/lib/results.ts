import { FORMAT_RO, HOOK_TOKENS, hookToken, type Clip, type ClipFormat, type Phase, type RefrenState } from "./contract";

// Calcule pentru perete și rezultate. Doar citim cheile din contract, nu adăugăm altele.

/** Batch-ul pe care îl arătăm la rezultate: ultimul cu „learning”, altfel 1. */
export function resultsBatch(state: RefrenState): number {
  const last = state.learnings.reduce((m, l) => Math.max(m, l.batch), 0);
  return last || 1;
}

/** Batch-ul „live” de pe perete: în faza batch2 votăm pe batch 2, altfel pe 1. */
export function liveBatch(state: RefrenState): 1 | 2 {
  return state.phase === "batch2" ? 2 : 1;
}

export function clipsOf(state: RefrenState, batch: number): Clip[] {
  return state.clips.filter((c) => c.batch === batch);
}

export function totalVotes(clips: Clip[]) {
  return clips.reduce((s, c) => s + c.votes, 0);
}

/** Clipul care conduce (null dacă nu are nimeni voturi încă). */
export function leader(clips: Clip[]): Clip | null {
  const top = [...clips].sort((a, b) => b.votes - a.votes)[0];
  return top && top.votes > 0 ? top : null;
}

export function pct(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export interface HookTally { id: string; letter: string; color: string; reason: string; votes: number; share: number }

/** Voturile adunate pe fiecare hook (A/B/C în ordinea din state). */
export function hookTallies(state: RefrenState, clips: Clip[]): HookTally[] {
  const total = totalVotes(clips);
  return state.hooks.map((h, i) => {
    const votes = totalVotes(clips.filter((c) => c.hook_id === h.id));
    const tok = HOOK_TOKENS[i % HOOK_TOKENS.length];
    return { id: h.id, letter: tok.letter, color: tok.color, reason: h.reason_ro, votes, share: pct(votes, total) };
  });
}

/** Voturile adunate pe format (doar formatele care apar), cele mai votate întâi. */
export function formatTallies(clips: Clip[]) {
  const total = totalVotes(clips);
  const by = new Map<ClipFormat, number>();
  clips.forEach((c) => by.set(c.format, (by.get(c.format) ?? 0) + c.votes));
  return [...by].map(([f, votes]) => ({ id: f, label: FORMAT_RO[f], votes, share: pct(votes, total) })).sort((a, b) => b.votes - a.votes);
}

/** Titlul-concluzie (din raportul V1 al lui Mario): spune ce a câștigat, nu citează textul. */
export function conclusion(state: RefrenState, win: Clip | null) {
  return win ? `Hook ${hookToken(state, win.hook_id).letter}, în format ${FORMAT_RO[win.format]}, a câștigat sala.` : "Încă numărăm voturile";
}

/** Ordinea pe perete: clipurile gata întâi, după voturi; apoi cele în lucru. */
export function wallOrder(clips: Clip[]): Clip[] {
  const rank = (c: Clip) => (c.status === "ready" ? 0 : c.status === "rendering" ? 1 : c.status === "queued" ? 2 : 3);
  return [...clips].sort((a, b) => rank(a) - rank(b) || b.votes - a.votes);
}

const PHASES: Phase[] = ["idle", "rendering", "voting", "learning", "batch2"];

/** Pentru demo/repetiție: ?faza=learning suprascrie faza din state (doar local, nu trimite nimic). */
export function phaseFromUrl(): Phase | null {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search).get("faza");
  return PHASES.includes(p as Phase) ? (p as Phase) : null;
}
