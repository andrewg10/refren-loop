"use client";
import { useEffect, useState } from "react";
import mock from "../../contract/mock.json";
import type { RefrenState } from "./contract";

// Fără NEXT_PUBLIC_API_BASE => lucrăm pe mock.json (design offline).
// Cu el setat => polling GET /api/state la 1s, cum cere contractul.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

export function useRefrenState(): RefrenState {
  const [state, setState] = useState<RefrenState>(mock as RefrenState);
  useEffect(() => {
    if (!API_BASE) return;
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
  if (!API_BASE) { console.info("[mock] vot", { clip_id: clipId, voter_id }); return; }
  try {
    await fetch(`${API_BASE}/api/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clip_id: clipId, voter_id }),
    });
  } catch { /* votul nu blochează UI-ul */ }
}
