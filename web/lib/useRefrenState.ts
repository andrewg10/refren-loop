"use client";
import { useEffect, useState } from "react";
import mock from "../../contract/mock.json";
import type { RefrenState } from "./contract";

// Implicit: polling GET /api/state la 1s pe același domeniu (tunelul trimite /api și /media la worker).
// NEXT_PUBLIC_API_BASE = alt domeniu pentru worker. NEXT_PUBLIC_MOCK=1 => mock.json (design offline).
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";
export const USE_MOCK = process.env.NEXT_PUBLIC_MOCK === "1";
// live: până vine primul /api/state nu arătăm nimic din mock (nici „Piesa demo”, nici /media/c1.mp4 => 404).
// vote_url gol = „încă se încarcă”; worker-ul trimite mereu un vote_url.
const LOADING: RefrenState = {
  phase: "idle", vote_url: "", song: { id: "", title: "", artist: "", duration_s: 0 },
  hooks: [], clips: [], learnings: [],
};
const START = USE_MOCK ? (mock as RefrenState) : LOADING;

/** true până la primul răspuns de la /api/state (doar live). Ecranele arată atunci un fundal neutru. */
export function isLoading(state: RefrenState) {
  return !USE_MOCK && state.vote_url === "";
}

// Ultimul răspuns bun de la /api/state (pentru indicatorul „reconectare…” de pe perete)
let lastOkAt = 0;
const STALE_MS = 5000;

/** true dacă /api/state n-a mai răspuns de 5s (doar live, după primul răspuns). */
export function useStale(): boolean {
  const [stale, setStale] = useState(false);
  useEffect(() => {
    if (USE_MOCK) return;
    const id = setInterval(() => setStale(lastOkAt > 0 && Date.now() - lastOkAt > STALE_MS), 1000);
    return () => clearInterval(id);
  }, []);
  return stale;
}

export function useRefrenState(): RefrenState {
  const [state, setState] = useState<RefrenState>(START);
  useEffect(() => {
    if (USE_MOCK) return;
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch(`${API_BASE}/api/state`, { cache: "no-store" });
        if (r.ok && alive) { setState(await r.json()); lastOkAt = Date.now(); }
      } catch { /* rețea picată: păstrăm ultima stare */ }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return state;
}

function voterId() {
  let id = localStorage.getItem("refren_voter_id");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("refren_voter_id", id); }
  return id;
}

/** Rezultatul votului, după CONTRACT.md: 409 = vot închis, 429 = prea repede, 404 = clip necunoscut. */
export type VoteResult = "ok" | "closed" | "too_fast" | "unknown_clip" | "error";

export async function sendVote(clipId: string): Promise<VoteResult> {
  const voter_id = voterId();
  if (USE_MOCK) { console.info("[mock] vot", { clip_id: clipId, voter_id }); return "ok"; }
  try {
    const r = await fetch(`${API_BASE}/api/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clip_id: clipId, voter_id }),
    });
    if (r.ok) return "ok";
    if (r.status === 409) return "closed";
    if (r.status === 429) return "too_fast";
    if (r.status === 404) return "unknown_clip";
    return "error";
  } catch { return "error"; /* rețea picată: votul nu blochează UI-ul */ }
}
