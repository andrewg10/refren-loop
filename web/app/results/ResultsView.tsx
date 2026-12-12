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
    <main className="flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[4vh]">
      <header className="flex items-baseline justify-between gap-8">
        <p className="font-mono text-[28px] uppercase tracking-widest text-dim">REFREN Loop · Rezultate batch {b}</p>
        <p className="truncate text-[28px] text-dim"><span className="font-display text-ink">{state.song.title}</span> · {state.song.artist}</p>
      </header>

      {/* Titlu sus: un singur mesaj */}
      <div className="mt-[3vh] flex items-center gap-5">
        {winTok && <HookDot letter={winTok.letter} color={winTok.color} size={52} />}
        <h1 className="font-display text-[clamp(44px,3.8vw,76px)] font-bold leading-tight text-balance">
          {win ? <>Ați ales: „{noBreak(win.moment_ro)}”</> : "Încă numărăm voturile"}
        </h1>
      </div>
      {win && <p className="mt-2 font-mono text-[20px] uppercase tracking-wider text-dim">Text generat cu AI, ales de sală</p>}

      {/* Bloc mare */}
      <section className="mt-[3vh] grid min-h-0 flex-1 grid-cols-[1fr_1.15fr_1.25fr] gap-[2vw]">
        <div className="card-glow flex min-h-0 flex-col items-center justify-between gap-4 p-[clamp(20px,1.7vw,32px)]">
          <p className="self-start font-mono text-[28px] uppercase tracking-wider text-dim">Câștigătorul</p>
          <div className="min-h-0" style={{ width: "min(32vh, 20vw)" }}>
            <ProgressRing value={share} fluid>
              <span key={share} className="bump font-display text-[clamp(56px,5vw,96px)] font-bold leading-none">{share}%</span>
            </ProgressRing>
          </div>
          <p className="whitespace-nowrap text-center text-[28px] text-dim">
            <span className="text-ink">{win?.votes ?? 0}</span> din {total} voturi
          </p>
        </div>

        <div className="card-glow flex min-h-0 flex-col p-[clamp(20px,1.7vw,32px)]">
          <p className="font-mono text-[28px] uppercase tracking-wider text-dim">Pe hook-uri</p>
          <div className="mt-6 flex min-h-0 flex-1 items-end gap-[1.5vw]">
            {tallies.map((t) => {
              const on = topHook?.id === t.id;
              return (
                <div key={t.id} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
                  <span className={`font-display text-[clamp(32px,2.4vw,48px)] font-bold leading-none ${on ? "text-ink" : "text-dim"}`}>{t.share}%</span>
                  <div className="flex w-full flex-1 items-end">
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

        <div className="card-glow flex min-h-0 flex-col p-[clamp(20px,1.7vw,32px)]">
          <p className="font-mono text-[28px] uppercase tracking-wider text-dim">Ce am învățat · generat cu AI</p>
          <p className="mt-6 font-display text-[clamp(32px,2.6vw,52px)] leading-snug text-balance">
            {learning ? noBreak(learning.text_ro) : "Analizăm voturile…"}
          </p>
          {topHook && (
            <p className="mt-auto pt-6 text-[28px] text-dim">Hook {topHook.letter}: {topHook.reason}</p>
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
    <footer className="mt-[3vh] flex items-center gap-[2vw]">
      <div className="shrink-0">
        <p className="font-mono text-[28px] uppercase tracking-wider text-dim">Batch 2 · texte AI</p>
        <p className="mt-1 hidden text-[28px] text-ink min-[1500px]:block">
          {active ? (clips.length ? "Votați din nou pe telefon" : "Clipurile noi sunt pe drum") : "Se face din ce am învățat"}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 gap-4">
        {clips.length === 0
          ? [0, 1, 2].map((i) => (
              <div key={i} className="grid h-24 flex-1 place-items-center rounded-[var(--radius-card)] border border-dashed border-line">
                <span className="breathe font-mono text-[28px] text-dim">în pregătire</span>
              </div>
            ))
          : clips.slice(0, 4).map((c) => {
              const tok = hookToken(state, c.hook_id);
              const ready = c.status === "ready";
              return (
                <div key={c.id} className={`card-glow flex min-w-0 flex-1 items-center gap-4 px-5 py-3 ${lead?.id === c.id ? "card-lead" : ""}`}>
                  <HookDot letter={tok.letter} color={tok.color} size={36} />
                  <p className={`line-clamp-2 min-w-0 flex-1 text-[28px] leading-tight ${ready ? "" : "breathe text-dim"}`}>
                    {ready ? c.moment_ro : c.status === "rendering" ? "Se randează…" : "În coadă"}
                  </p>
                  {ready && <span key={c.votes} className="bump font-display text-[36px] font-bold">{pct(c.votes, total)}%</span>}
                </div>
              );
            })}
      </div>
    </footer>
  );
}
