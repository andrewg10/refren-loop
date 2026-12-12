"use client";
import { useEffect, useState } from "react";
import type { Clip } from "./contract";

// Perete: fiecare card video rămâne pe loc. Dacă l-am reordona/înlocui la fiecare vot (polling 1s),
// React ar muta sau re-monta <video>: clipul se reîncarcă de la zero => sacadări și înghețări pe proiector.
export const WALL_HOLD_MS = 8000; // cel mai des schimbăm un clip de pe perete (doar când se schimbă topul)

/**
 * Sloturile de pe perete (id-uri), pur: `prev` = ce e acum pe perete, `want` = topul dorit (în ordine).
 * - același set => aceeași ordine (niciun card nu se mișcă; „lider” se vede din contur, nu din poziție);
 * - un clip dispărut (alt batch) sau un loc liber => se umple imediat;
 * - topul s-a schimbat => înlocuim pe loc doar cardul ieșit, cel mult o dată la `holdMs`.
 */
export function nextSlots(prev: string[], want: string[], exists: Set<string>, n: number, canSwap: boolean): string[] {
  const kept = prev.filter((id) => exists.has(id)).slice(0, n);
  const missing = want.filter((id) => !kept.includes(id));
  // locuri libere (început, clip nou gata, batch nou): le umplem fără să atingem restul
  const out = [...kept];
  while (out.length < n && missing.length) out.push(missing.shift()!);
  if (!canSwap || missing.length === 0) return same(out, prev) ? prev : out;
  // schimbare de top: ieșitul cu cel mai slab loc în `want` e înlocuit pe loc de primul intrat
  const rank = (id: string) => { const i = want.indexOf(id); return i < 0 ? Infinity : i; };
  const outIdx = out.reduce((w, id, i) => (rank(id) > rank(out[w]) ? i : w), 0);
  if (rank(out[outIdx]) === Infinity || rank(out[outIdx]) >= n) out[outIdx] = missing[0];
  return same(out, prev) ? prev : out;
}

function same(a: string[], b: string[]) {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/** Clipurile de pe perete, cu sloturi stabile (vezi `nextSlots`). `ranked` = ordinea dorită (wallOrder). */
export function useWallSlots(ranked: Clip[], n: number, holdMs = WALL_HOLD_MS): Clip[] {
  const [slots, setSlots] = useState<{ ids: string[]; at: number }>(() => ({ ids: ranked.slice(0, n).map((c) => c.id), at: 0 }));
  const wantKey = ranked.slice(0, n).map((c) => c.id).join(",");
  const allKey = ranked.map((c) => c.id).join(",");

  useEffect(() => {
    const want = wantKey ? wantKey.split(",") : [];
    const exists = new Set(allKey ? allKey.split(",") : []);
    const update = () => setSlots((s) => {
      const now = Date.now();
      const ids = nextSlots(s.ids, want, exists, n, now - s.at >= holdMs);
      return ids === s.ids ? s : { ids, at: now };
    });
    update();
    // topul s-a schimbat în fereastra de așteptare: reverificăm după ea (pollingul nu re-rulează efectul dacă topul rămâne același)
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [wantKey, allKey, n, holdMs]);

  const byId = new Map(ranked.map((c) => [c.id, c]));
  return slots.ids.map((id) => byId.get(id)).filter((c): c is Clip => !!c);
}
