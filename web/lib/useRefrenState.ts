"use client";
import { useEffect, useState } from "react";
import mock from "../../contract/mock.json";
import type { RefrenState } from "./contract";

// Implicit: polling GET /api/state la 1s pe același domeniu (tunelul trimite /api și /media la worker).
// NEXT_PUBLIC_API_BASE = alt domeniu pentru worker. NEXT_PUBLIC_MOCK=1 => mock.json (design offline).
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";
export const USE_MOCK = process.env.NEXT_PUBLIC_MOCK === "1";
// live: pornim fără clipurile din mock, ca să nu cerem /media/c1.mp4 (404) până vine primul /api/state
const START = (USE_MOCK ? mock : { ...mock, hooks: [], clips: [], learnings: [] }) as RefrenState;

export function useRefrenState(): RefrenState {
  const [state, setState] = useState<RefrenState>(START);
  useEffect(() => {
    if (USE_MOCK) return;
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch(`${API_BASE}/api/state`, { cache: "no-store" });
        if (r.ok && alive) setState(await r.json());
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

export async function sendVote(clipId: string) {
  const voter_id = voterId();
  if (USE_MOCK) { console.info("[mock] vot", { clip_id: clipId, voter_id }); return; }
  try {
    await fetch(`${API_BASE}/api/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clip_id: clipId, voter_id }),
    });
  } catch { /* votul nu blochează UI-ul */ }
}
