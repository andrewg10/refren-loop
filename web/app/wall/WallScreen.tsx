"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isLoading, useRefrenState, useStale } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useDemoPhase } from "@/lib/useDemoPhase";
import { clipsOf, leader, liveBatch, pct, totalVotes, wallOrder } from "@/lib/results";
import { WallClip } from "@/components/WallClip";
import { feedOf } from "@/components/FeedChrome";
import { PhoneSwitch } from "@/lib/phone";
import { useWallSlots } from "@/lib/wallSlots";
import { ProgressRing } from "@/components/ProgressRing";
import { ResultsView } from "@/app/results/ResultsView";
import { VoteQr } from "@/components/VoteQr";

const MAX_CARDS = 4; // 4 telefoane 9:16 + coloana cu QR (Andrei, 12 Dec: toate cele 4 formate rămân, 4 pe ecran)

// Peretele pentru proiector: o singură URL, ecranul se schimbă singur după `phase`.
export function WallScreen() {
  const state = useDemoPhase(useRefrenState());
  const stale = useStale();
  const closing = useClosingBeat(state.phase);
  if (isLoading(state)) return <LoadingScreen />;

  // Momentul „votul s-a închis”: 1,5s între vot și rezultate, ca sala să simtă trecerea
  if (closing) {
    return (
      <main key="closing" className="phase-in flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[4vh]">
        <WallHeader title={state.song.title} artist={state.song.artist} stale={stale} />
        <section className="flex flex-1 items-center justify-center">
          <Message title="Votul s-a închis" sub="AI-ul învață din voturile voastre." />
        </section>
      </main>
    );
  }

  // După vot: rezultatele batch-ului 1 + batch 2 live (votul pe batch 2 rămâne pe telefoane)
  if (state.phase === "learning" || state.phase === "batch2") {
    return <div key="results" className="phase-in"><ResultsView state={state} /></div>;
  }

  return (
    // key = faza => la fiecare schimbare ecranul intră cu un fade scurt (oprit de prefers-reduced-motion)
    <main key={state.phase} className="phase-in flex h-dvh w-full flex-col overflow-hidden px-[3vw] py-[4vh]">
      <WallHeader title={state.song.title} artist={state.song.artist} stale={stale} />
      {state.phase === "idle" && <Idle url={state.vote_url} />}
      {state.phase === "rendering" && <Rendering state={state} />}
      {state.phase === "voting" && <Voting state={state} />}
    </main>
  );
}

/** true 1,5s după trecerea voting -> learning (nu la ?faza=, unde faza nu se schimbă). */
function useClosingBeat(phase: string) {
  const [closing, setClosing] = useState(false);
  const prev = useRef(phase);
  useEffect(() => {
    const from = prev.current;
    prev.current = phase;
    if (from === "voting" && phase === "learning") {
      setClosing(true);
      const t = setTimeout(() => setClosing(false), 1500);
      return () => { clearTimeout(t); setClosing(false); };
    }
  }, [phase]);
  return closing;
}

function WallHeader({ title, artist, stale }: { title: string; artist: string; stale: boolean }) {
  return (
    <header className="flex items-baseline justify-between gap-8">
      <p className="flex items-baseline gap-4 font-label text-[length:var(--t)] uppercase tracking-widest text-dim">
        <Link href="/live" title="Înapoi la dashboard">REFREN Loop</Link>
        {/* worker-ul nu mai răspunde: semn discret, peretele păstrează ultima stare */}
        {stale && <span className="breathe normal-case tracking-normal" role="status">· reconectare…</span>}
      </p>
      <p className="truncate text-[length:var(--t)] text-dim">
        <span className="font-semibold text-ink">{title}</span> · {artist}
      </p>
    </header>
  );
}

function Message({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="text-center">
      <h1 className="font-display text-[clamp(48px,4.6vw,88px)] font-extrabold leading-tight text-balance">{title}</h1>
      {sub && <p className="mt-4 text-[clamp(28px,1.8vw,36px)] text-dim">{sub}</p>}
    </div>
  );
}

function Idle({ url }: { url: string }) {
  return (
    <section className="flex flex-1 items-center justify-center gap-[5vw]">
      <Message title="O melodie intră. Clipurile ies. Voi alegeți." sub="Deschide pagina de vot de acum." />
      <div className="shrink-0" style={{ width: "min(40vh, 24vw)" }}><VoteQr url={url} /></div>
      {/* brand: doar înainte de start, nu încarcă ecranul în timpul votului */}
      <p className="absolute bottom-[4vh] right-[3vw] font-label text-[length:var(--t)] uppercase tracking-widest text-dim">Ventira Studio</p>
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
          <p className="mt-2 font-label text-[length:var(--t)] uppercase tracking-wider text-dim">clipuri gata</p>
        </div>
      </ProgressRing></div>
      <Message title="Generăm clipurile acum" sub="Votul se deschide când apar primele." />
      <div className="shrink-0" style={{ width: "min(34vh, 20vw)" }}><VoteQr url={state.vote_url} label="Intră de acum" /></div>
    </section>
  );
}

function Voting({ state }: { state: ReturnType<typeof useRefrenState> }) {
  const b = liveBatch(state);
  const batch = clipsOf(state, b);
  const total = totalVotes(batch);
  const lead = leader(batch);
  // sloturi stabile: un vot nou nu mută și nu re-montează video-urile (altfel sacadează/îngheață)
  const shown = useWallSlots(wallOrder(batch), MAX_CARDS);
  const pending = batch.filter((c) => c.status === "queued" || c.status === "rendering").length;
  const hidden = Math.max(0, batch.length - shown.length); // ex. 12 clipuri: 4 pe perete, restul doar pe telefoane
  const [tools, setTools] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "p") setTools((t) => !t); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section className="mt-[3vh] flex min-h-0 flex-1 items-stretch justify-center gap-[3vw]">
      {shown.length === 0 ? (
        <div className="grid flex-1 place-items-center">
          <Message title="Primele clipuri sunt pe drum" />
        </div>
      ) : (
        <div className="flex min-w-0 items-stretch gap-[1.5vw]">
          {shown.map((c, i) => (
            <WallClip key={c.id} clip={c} state={state} share={pct(c.votes, total)} lead={lead?.id === c.id} feed={feedOf(i)} />
          ))}
        </div>
      )}
      {/* Coloana din dreapta: QR mare (de aici intră publicul) + totalul de voturi */}
      <aside className="flex shrink-0 flex-col items-center justify-between gap-[2vh]" style={{ width: "min(36vh, 17vw)" }}>
        <VoteQr url={state.vote_url} compact />
        <div className="text-center">
          <p>
            <span key={total} className="bump font-display text-[clamp(72px,7vw,136px)] font-extrabold leading-none">{total}</span>
            <span className="ml-4 font-label text-[length:var(--t)] uppercase tracking-wider text-dim">voturi</span>
          </p>
          <p className="mt-2 font-label text-[length:var(--t)] text-dim">
            {pending > 0 ? `încă ${pending} în lucru` : hidden > 0 ? `+${hidden} clipuri pe telefoane` : `${batch.length} clipuri`}
          </p>
          {/* unealtă de regie, nu pentru sală: apare doar cu tasta P */}
          {tools && <PhoneSwitch className="mt-3" />}
        </div>
      </aside>
    </section>
  );
}
