"use client";
import { useRefrenState } from "@/lib/useRefrenState";
import { useDemoPhase } from "@/lib/useDemoPhase";
import { clipsOf, leader, liveBatch, pct, totalVotes, wallOrder } from "@/lib/results";
import { WallClip } from "@/components/WallClip";
import { ProgressRing } from "@/components/ProgressRing";
import { ResultsView } from "@/app/results/ResultsView";

const MAX_CARDS = 4; // peste 4 carduri 9:16 nu mai încap mari pe 16:9

// Peretele pentru proiector: o singură URL, ecranul se schimbă singur după `phase`.
export function WallScreen() {
  const state = useDemoPhase(useRefrenState());

  // După vot: rezultatele batch-ului 1 + batch 2 live (votul pe batch 2 rămâne pe telefoane)
  if (state.phase === "learning" || state.phase === "batch2") return <ResultsView state={state} />;

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[4vh]">
      <WallHeader title={state.song.title} artist={state.song.artist} />
      {state.phase === "idle" && <Idle />}
      {state.phase === "rendering" && <Rendering state={state} />}
      {state.phase === "voting" && <Voting state={state} />}
    </main>
  );
}

function WallHeader({ title, artist }: { title: string; artist: string }) {
  return (
    <header className="flex items-baseline justify-between gap-8">
      <p className="font-mono text-[28px] uppercase tracking-widest text-dim">REFREN Loop</p>
      <p className="truncate text-[28px] text-dim">
        <span className="font-display text-ink">{title}</span> · {artist}
      </p>
    </header>
  );
}

function Message({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="text-center">
      <h1 className="font-display text-[clamp(48px,4.6vw,88px)] font-bold leading-tight text-balance">{title}</h1>
      {sub && <p className="mt-4 text-[clamp(28px,1.8vw,36px)] text-dim">{sub}</p>}
    </div>
  );
}

function Idle() {
  return (
    <section className="grid flex-1 place-items-center">
      <Message title="O melodie intră. Clipurile ies. Voi alegeți." sub="Începem în câteva momente." />
    </section>
  );
}

function Rendering({ state }: { state: ReturnType<typeof useRefrenState> }) {
  const batch = clipsOf(state, liveBatch(state));
  const ready = batch.filter((c) => c.status === "ready").length;
  const p = pct(ready, batch.length);
  return (
    <section className="flex flex-1 items-center justify-center gap-[5vw]">
      <div style={{ width: "min(46vh, 30vw)" }}><ProgressRing value={p} fluid>
        <div>
          <p className="font-display text-[88px] font-bold leading-none">{ready}<span className="text-dim">/{batch.length}</span></p>
          <p className="mt-2 font-mono text-[28px] uppercase tracking-wider text-dim">clipuri gata</p>
        </div>
      </ProgressRing></div>
      <Message title="Generăm clipurile acum" sub="Votul se deschide când apar primele." />
    </section>
  );
}

function Voting({ state }: { state: ReturnType<typeof useRefrenState> }) {
  const b = liveBatch(state);
  const batch = clipsOf(state, b);
  const total = totalVotes(batch);
  const lead = leader(batch);
  const shown = wallOrder(batch).slice(0, MAX_CARDS);
  const pending = batch.filter((c) => c.status === "queued" || c.status === "rendering").length;

  return (
    <>
      {/* Un singur mesaj: votați de pe telefon */}
      <div className="mt-[3vh] flex items-end justify-between gap-8">
        <h1 className="font-display text-[clamp(48px,4vw,80px)] font-bold leading-none">
          {b === 2 ? "Batch 2: votați din nou" : "Votați de pe telefon"}
        </h1>
        <p className="shrink-0 text-right">
          <span key={total} className="bump font-display text-[clamp(48px,4vw,80px)] font-bold leading-none">{total}</span>
          <span className="ml-3 font-mono text-[28px] uppercase tracking-wider text-dim">voturi</span>
        </p>
      </div>

      <section className="mt-[3vh] flex min-h-0 flex-1 items-stretch justify-center gap-[2vw]">
        {shown.length === 0 ? (
          <div className="grid flex-1 place-items-center">
            <Message title="Primele clipuri sunt pe drum" />
          </div>
        ) : (
          shown.map((c) => (
            <div key={c.id} className="h-full min-w-0">
              <WallClip clip={c} state={state} share={pct(c.votes, total)} lead={lead?.id === c.id} />
            </div>
          ))
        )}
      </section>

      <footer className="mt-[3vh] flex items-center justify-between gap-8 text-[28px]">
        <p className="font-mono text-ink">{prettyUrl(state.vote_url)}</p>
        <p className="font-mono text-dim">
          {pending > 0 ? `încă ${pending} în lucru` : `${batch.length} clipuri`}
        </p>
      </footer>
    </>
  );
}

// „https://exemplu.ro/vote” => „exemplu.ro/vote” (mai ușor de citit de la distanță)
function prettyUrl(u: string) {
  return u.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
