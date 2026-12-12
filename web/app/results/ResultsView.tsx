"use client";
import { hookToken, type RefrenState } from "@/lib/contract";
import { clipsOf, hookTallies, leader, pct, resultsBatch, totalVotes } from "@/lib/results";
import { ProgressRing } from "@/components/ProgressRing";
import { noBreak } from "@/lib/text";
import { HookDot } from "@/components/HookDot";

// Rezultate pe proiector: titlu sus (câștigătorul), bloc mare (cerc + bare + ce am învățat), batch 2 jos.
export function ResultsView({ state }: { state: RefrenState }) {
  const b = resultsBatch(state);
  const clips = clipsOf(state, b);
  const total = totalVotes(clips);
  const win = leader(clips);
  const share = win ? pct(win.votes, total) : 0;
  const tallies = hookTallies(state, clips);
  const topHook = tallies.reduce<(typeof tallies)[number] | null>((m, t) => (t.votes > (m?.votes ?? 0) ? t : m), null);
  const maxVotes = Math.max(1, ...tallies.map((t) => t.votes));
  const learning = state.learnings.find((l) => l.batch === b);
  const winTok = win ? hookToken(state, win.hook_id) : null;

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[3.5vh]">
      <header className="flex shrink-0 items-baseline justify-between gap-8">
        <p className="shrink-0 whitespace-nowrap font-mono text-[length:var(--res-t)] uppercase tracking-widest text-dim">REFREN Loop · Rezultate batch {b}</p>
        <p className="min-w-0 truncate text-[length:var(--res-t)] text-dim"><span className="font-display text-ink">{state.song.title}</span> · {state.song.artist}</p>
      </header>

      {/* Titlu sus: un singur mesaj. Pe ecrane joase (proiector 1863x817) scade după înălțime, max 2 rânduri. */}
      <div className="mt-[2.5vh] flex shrink-0 items-center gap-5">
        {winTok && <HookDot letter={winTok.letter} color={winTok.color} size={52} />}
        <h1 className="line-clamp-2 font-display text-[clamp(26px,min(3.8vw,6.5vh),76px)] font-bold leading-[1.15] text-balance">
          {win ? <>Ați ales: „{noBreak(win.moment_ro)}”</> : "Încă numărăm voturile"}
        </h1>
      </div>
      {win && <p className="mt-2 shrink-0 font-mono text-[28px] uppercase tracking-wider text-dim">Text generat cu AI, ales de sală</p>}

      {/* Bloc mare: fiecare card își ține conținutul înăuntru (overflow-hidden), nimic nu intră peste batch 2 */}
      <section className="mt-[2.5vh] grid min-h-0 flex-1 grid-cols-[0.85fr_1fr_1.5fr] gap-[2vw]">
        <div className="card-glow flex min-h-0 flex-col items-center gap-3 overflow-hidden p-[clamp(20px,1.7vw,32px)]">
          <p className="self-start font-mono text-[length:var(--res-t)] uppercase tracking-wider text-dim">Câștigător</p>
          {/* cercul ia cât loc rămâne în card: latura = min(lățime, înălțime) prin container query */}
          <div className="grid min-h-0 w-full flex-1 place-items-center" style={{ containerType: "size" }}>
            <div style={{ width: "min(100cqw, 100cqh)" }}>
              <ProgressRing value={share} fluid>
                <span key={share} className="bump font-display text-[clamp(24px,24cqmin,96px)] font-bold leading-none">{share}%</span>
              </ProgressRing>
            </div>
          </div>
          <p className="shrink-0 whitespace-nowrap text-center text-[length:var(--res-t)] leading-tight text-dim">
            <span className="text-ink">{win?.votes ?? 0}</span> din {total} voturi
          </p>
        </div>

        <div className="card-glow flex min-h-0 flex-col overflow-hidden p-[clamp(20px,1.7vw,32px)]">
          {/* „total”: aici se adună toate formatele unui hook, de aceea nu e același procent ca în cerc (un singur clip) */}
          <p className="font-mono text-[length:var(--res-t)] uppercase leading-tight tracking-wider text-dim">Total pe hook-uri</p>
          <div className="mt-4 flex min-h-0 flex-1 items-end gap-[1.5vw]">
            {tallies.map((t) => {
              const on = topHook?.id === t.id;
              return (
                <div key={t.id} className="flex h-full min-h-0 flex-1 flex-col items-center justify-end gap-3">
                  <span className={`font-display text-[clamp(20px,2.4vw,48px)] font-bold leading-none ${on ? "text-ink" : "text-dim"}`}>{t.share}%</span>
                  <div className="flex min-h-0 w-full flex-1 items-end">
                    <div
                      className={`bar-grow w-full rounded-2xl ${on ? "bar-on" : "bar-off"}`}
                      style={{ height: `${Math.max(4, (t.votes / maxVotes) * 100)}%` }}
                      aria-label={`Hook ${t.letter}: ${t.votes} voturi`}
                    />
                  </div>
                  <HookDot letter={t.letter} color={t.color} size={40} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-glow flex min-h-0 flex-col overflow-hidden p-[clamp(20px,1.7vw,32px)]">
          <p className="shrink-0 font-mono text-[length:var(--res-t)] uppercase leading-tight tracking-wider text-dim">Ce am învățat · text AI</p>
          {/* textul AI poate fi lung: scade cu ecranul (min 28px) și se taie cu fade în card, nu iese din el */}
          <p className="fade-bottom mt-4 min-h-0 flex-1 overflow-hidden font-display text-[clamp(var(--res-t),min(2.4vw,4.2vh),52px)] leading-[1.25] text-balance">
            {learning ? noBreak(learning.text_ro) : <span className="breathe">Claude citește voturile voastre…</span>}
          </p>
          {topHook && (
            <p className="shrink-0 truncate pt-4 text-[length:var(--res-t)] leading-tight text-dim">Hook {topHook.letter}: {topHook.reason}</p>
          )}
        </div>
      </section>

      <Batch2 state={state} />
    </main>
  );
}

function Batch2({ state }: { state: RefrenState }) {
  const clips = clipsOf(state, 2);
  const total = totalVotes(clips);
  const lead = leader(clips);
  const active = state.phase === "batch2";

  return (
    <footer className="mt-[2.5vh] flex shrink-0 items-center gap-[2vw]">
      <div className="shrink-0">
        <p className="font-mono text-[length:var(--res-t)] uppercase tracking-wider text-dim">Batch 2 · texte AI</p>
        <p className="mt-1 hidden text-[length:var(--res-t)] text-ink min-[1500px]:block">
          {active ? (clips.length ? "Votați din nou pe telefon" : "Clipurile noi sunt pe drum") : "Se face din ce am învățat"}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 gap-4">
        {clips.length === 0
          ? [0, 1, 2].map((i) => (
              <div key={i} className="grid h-[clamp(64px,9vh,96px)] flex-1 place-items-center rounded-[var(--radius-card)] border border-dashed border-line">
                <span className="breathe font-mono text-[length:var(--res-t)] text-dim">în pregătire</span>
              </div>
            ))
          : clips.slice(0, 4).map((c) => {
              const tok = hookToken(state, c.hook_id);
              const ready = c.status === "ready";
              return (
                <div key={c.id} className={`card-glow flex min-w-0 flex-1 items-center gap-4 px-5 py-3 ${lead?.id === c.id ? "card-lead" : ""}`}>
                  {/* pe ecrane înguste lăsăm loc textului: punctul de hook apare doar de la 1500px */}
                  <span className="hidden shrink-0 min-[1500px]:block"><HookDot letter={tok.letter} color={tok.color} size={36} /></span>
                  <p className={`line-clamp-2 min-w-0 flex-1 text-[length:var(--res-t)] leading-tight ${ready ? "" : "breathe text-dim"}`}>
                    {ready ? c.moment_ro : c.status === "rendering" ? "Se randează…" : "În coadă"}
                  </p>
                  {ready && <span key={c.votes} className="bump font-display text-[clamp(22px,2vw,36px)] font-bold">{pct(c.votes, total)}%</span>}
                </div>
              );
            })}
      </div>
    </footer>
  );
}
