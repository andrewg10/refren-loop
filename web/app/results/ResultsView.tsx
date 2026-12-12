"use client";
import { hookToken, type RefrenState } from "@/lib/contract";
import { clipsOf, hookTallies, leader, pct, resultsBatch, totalVotes } from "@/lib/results";
import { WallClip } from "@/components/WallClip";
import { noBreak } from "@/lib/text";
import { HookDot } from "@/components/HookDot";

// Rezultate pe proiector: clipul câștigător în telefon (stânga), „Ați ales” + lecția AI mare + hook-uri (dreapta), batch 2 jos.
export function ResultsView({ state }: { state: RefrenState }) {
  const b = resultsBatch(state);
  const clips = clipsOf(state, b);
  const total = totalVotes(clips);
  const win = leader(clips);
  const share = win ? pct(win.votes, total) : 0;
  const tallies = hookTallies(state, clips);
  const topHook = tallies.reduce<(typeof tallies)[number] | null>((m, t) => (t.votes > (m?.votes ?? 0) ? t : m), null);
  const learning = state.learnings.find((l) => l.batch === b);

  const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties; // reveal în trepte: câștigător, lecție, hook-uri, batch 2

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[3.5vh]">
      <header className="flex shrink-0 items-baseline justify-between gap-8">
        <p className="shrink-0 whitespace-nowrap font-label text-[length:var(--res-t)] uppercase tracking-widest text-dim">REFREN Loop · Rezultate batch {b}</p>
        <p className="min-w-0 truncate text-[length:var(--res-t)] text-dim"><span className="font-semibold text-ink">{state.song.title}</span> · {state.song.artist}</p>
      </header>

      <section className="mt-[2.5vh] flex min-h-0 flex-1 gap-[3vw]">
        {/* Stânga: clipul câștigător rulează în telefon, cu voturile lui dedesubt */}
        {win && (
          <div className="rise shrink-0" style={d(0)}>
            <WallClip clip={win} state={state} share={share} lead />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-[2.5vh]">
          <div className="rise shrink-0" style={d(250)}>
            <p className="font-label text-[length:var(--res-t)] uppercase tracking-wider text-accent">{win ? "Ați ales" : "Rezultate"}</p>
            {/* Pe ecrane joase (proiector 1863x817) scade după înălțime, max 2 rânduri. */}
            <h1 className="mt-1 line-clamp-2 font-display text-[clamp(26px,min(3.8vw,6.5vh),76px)] font-extrabold leading-[1.1] text-balance">
              {win ? <>„{noBreak(win.moment_ro)}”</> : "Încă numărăm voturile"}
            </h1>
            {win && <p className="mt-2 font-label text-[length:var(--res-t)] uppercase tracking-wider text-dim">Text generat cu AI, ales de sală</p>}
          </div>

          {/* Lecția AI = mesajul principal al ecranului */}
          <div className="rise card flex min-h-0 flex-1 flex-col overflow-hidden border-l-4 !border-l-accent p-[clamp(20px,1.7vw,32px)]" style={d(700)}>
            <p className="shrink-0 font-label text-[length:var(--res-t)] uppercase leading-tight tracking-wider text-dim">Ce am învățat · text AI</p>
            {/* textul AI poate fi lung: scade cu ecranul (min 28px) și se taie cu fade în card, nu iese din el */}
            <p className="fade-bottom mt-3 min-h-0 flex-1 overflow-hidden font-display text-[clamp(var(--res-t),min(2.6vw,4.6vh),56px)] font-bold leading-[1.2] text-balance">
              {learning ? noBreak(learning.text_ro) : <span className="breathe text-dim">Claude citește voturile voastre…</span>}
            </p>
          </div>

          {/* „total”: aici se adună toate formatele unui hook, de aceea nu e același procent ca la clipul câștigător */}
          <div className="rise shrink-0" style={d(1100)}>
            <p className="font-label text-[length:var(--res-t)] uppercase leading-tight tracking-wider text-dim">Total pe hook-uri</p>
            <div className="mt-3 grid grid-cols-3 gap-[2vw]">
              {tallies.map((t) => {
                const on = topHook?.id === t.id;
                return (
                  <div key={t.id} className="flex items-center gap-4" aria-label={`Hook ${t.letter}: ${t.votes} voturi`}>
                    <HookDot letter={t.letter} size={40} />
                    <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bar-off">
                      <div className={`bar-grow h-full rounded-full ${on ? "bar-on" : "bg-ink"}`} style={{ width: `${t.share}%` }} />
                    </div>
                    <span className={`font-display text-[clamp(22px,2vw,40px)] font-extrabold leading-none ${on ? "text-accent" : "text-ink"}`}>{t.share}%</span>
                  </div>
                );
              })}
            </div>
            {topHook && <p className="mt-2 truncate text-[length:var(--res-t)] leading-tight text-dim">Hook {topHook.letter}: {topHook.reason}</p>}
          </div>
        </div>
      </section>

      <div className="rise shrink-0" style={d(1500)}><Batch2 state={state} /></div>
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
        <p className="font-label text-[length:var(--res-t)] uppercase tracking-wider text-dim">Batch 2 · texte AI</p>
        <p className="mt-1 hidden text-[length:var(--res-t)] text-ink min-[1500px]:block">
          {active ? (clips.length ? "Votați din nou pe telefon" : "Clipurile noi sunt pe drum") : "Se face din ce am învățat"}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 gap-4">
        {clips.length === 0
          ? [0, 1, 2].map((i) => (
              <div key={i} className="grid h-[clamp(64px,9vh,96px)] flex-1 place-items-center rounded-[var(--radius-card)] border border-dashed border-line">
                <span className="breathe font-label text-[length:var(--res-t)] text-dim">în pregătire</span>
              </div>
            ))
          : clips.slice(0, 4).map((c) => {
              const tok = hookToken(state, c.hook_id);
              const ready = c.status === "ready";
              return (
                <div key={c.id} className={`card flex min-w-0 flex-1 items-center gap-4 px-5 py-3 ${lead?.id === c.id ? "card-lead" : ""}`}>
                  {/* pe ecrane înguste lăsăm loc textului: punctul de hook apare doar de la 1500px */}
                  <span className="hidden shrink-0 min-[1500px]:block"><HookDot letter={tok.letter} size={36} /></span>
                  <p className={`line-clamp-2 min-w-0 flex-1 text-[length:var(--res-t)] leading-tight ${ready ? "" : "breathe text-dim"}`}>
                    {ready ? c.moment_ro : c.status === "rendering" ? "Se randează…" : "În coadă"}
                  </p>
                  {ready && <span key={c.votes} className="bump font-display text-[clamp(22px,2vw,36px)] font-extrabold">{pct(c.votes, total)}%</span>}
                </div>
              );
            })}
      </div>
    </footer>
  );
}
