import { HOOK_TOKENS, fmtTime, type RefrenState } from "@/lib/contract";

// Piesa ca bandă de la 0:00 la final, cu hook-urile marcate unde sunt (ideea din macheta V1 a lui Mario).
// `top` = hook-ul care conduce (accent). Mărimea textului vine de la părinte.
export function HookStrip({ state, top, height = "clamp(48px,7vh,80px)" }: { state: RefrenState; top?: string | null; height?: string }) {
  const d = Math.max(1, state.song.duration_s);
  return (
    <div>
      <div
        className="relative rounded-lg"
        style={{ height, background: "repeating-linear-gradient(90deg, var(--line) 0 2px, transparent 2px 6px)" }}
        role="img"
        aria-label={`Hook-urile din piesă: ${state.hooks.map((h, i) => `${HOOK_TOKENS[i % HOOK_TOKENS.length].letter} la ${fmtTime(h.start_s)}`).join(", ")}`}
      >
        {state.hooks.map((h, i) => (
          <div
            key={h.id}
            className={`absolute inset-y-0 grid place-items-center rounded-md border-2 font-bold ${h.id === top ? "border-accent bg-accent text-bg" : "border-ink bg-bg text-ink"}`}
            style={{ left: `${Math.min(97, (h.start_s / d) * 100)}%`, width: `${Math.max(3, ((h.end_s - h.start_s) / d) * 100)}%` }}
          >
            {HOOK_TOKENS[i % HOOK_TOKENS.length].letter}
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between font-label text-[0.7em] text-dim" aria-hidden><span>0:00</span><span>{fmtTime(d)}</span></div>
    </div>
  );
}
