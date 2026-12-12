"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isLoading, sendVote, useRefrenState } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import type { Phase } from "@/lib/contract";
import { ClipCard } from "./ClipCard";
import { liveBatch } from "@/lib/results";
import { useDemoPhase } from "@/lib/useDemoPhase";

type Decision = "like" | "skip";
const STORE = "refren_decisions";
const RUN_STORE = "refren_run_id"; // run_id-ul pentru care sunt valabile deciziile din STORE
const SWIPE_PX = 110; // cât trebuie tras ca să conteze ca vot
const EXIT_MS = 260;

export function VoteScreen() {
  const state = useDemoPhase(useRefrenState());
  const [decided, setDecided] = useState<Record<string, Decision>>({});
  const [drag, setDrag] = useState(0);
  const [exiting, setExiting] = useState<Decision | null>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; id: number } | null>(null);
  // 409 de la /api/vote: votul e închis chiar dacă polling-ul încă arată faza veche
  const [closedPhase, setClosedPhase] = useState<Phase | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const rejected = useRef(new Set<string>()); // voturi respinse (409/429): cardul revine în coadă

  // Faza s-a schimbat (ex. learning -> batch2 sau un start nou): uităm 409-ul vechi
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetare la schimbarea fazei venite din polling
    if (closedPhase && state.phase !== closedPhase) setClosedPhase(null);
  }, [state.phase, closedPhase]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  // localStorage doar după montare (altfel HTML-ul de pe server nu se potrivește)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- citire unică din localStorage după hidratare
    try { setDecided(JSON.parse(localStorage.getItem(STORE) ?? "{}")); } catch {}
  }, []);

  // Run nou (/api/start, și din cache): voturile vechi nu mai contează, telefonul arată din nou toate clipurile.
  // Fără run_id (mock vechi / încărcare) nu atingem nimic.
  const runId = state.run_id;
  useEffect(() => {
    if (!runId) return;
    if (localStorage.getItem(RUN_STORE) === runId) return;
    localStorage.setItem(RUN_STORE, runId);
    localStorage.removeItem(STORE);
    rejected.current.clear();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetare când worker-ul pornește un run nou
    setDecided({});
    setClosedPhase(null);
  }, [runId]);

  // Doar batch-ul activ: în „voting” batch 1, în „batch2” batch 2 (altfel apar clipuri din runda greșită)
  const batch = liveBatch(state);
  const ready = useMemo(() => state.clips.filter((c) => c.status === "ready" && c.batch === batch), [state.clips, batch]);
  const queue = ready.filter((c) => !decided[c.id]);
  const pending = state.clips.filter((c) => c.batch === batch && (c.status === "queued" || c.status === "rendering")).length;
  const current = queue[0];
  const next = queue[1];
  const doneCount = ready.length - queue.length;

  const decide = useCallback((d: Decision) => {
    if (!current || exiting) return;
    setExiting(d);
    const id = current.id;
    const phaseNow = state.phase;
    if (d === "like") {
      sendVote(id).then((res) => {
        if (res === "ok" || res === "unknown_clip") return; // 404: clipul nu mai există, nu-l readucem
        // votul nu s-a numărat: scoatem decizia, ca să nu pară votat
        rejected.current.add(id);
        setDecided((prev) => {
          if (!(id in prev)) return prev;
          const { [id]: _, ...rest } = prev; // eslint-disable-line @typescript-eslint/no-unused-vars
          localStorage.setItem(STORE, JSON.stringify(rest));
          return rest;
        });
        if (res === "closed") setClosedPhase(phaseNow);
        else if (res === "too_fast") setNotice("Prea repede. Mai încearcă peste câteva secunde.");
        else setNotice("Votul nu a ajuns. Încearcă din nou.");
      });
    }
    navigator.vibrate?.(12);
    setTimeout(() => {
      if (rejected.current.delete(id)) { setExiting(null); setDrag(0); return; }
      setDecided((prev) => {
        const nextState = { ...prev, [id]: d };
        localStorage.setItem(STORE, JSON.stringify(nextState));
        return nextState;
      });
      setExiting(null);
      setDrag(0);
    }, EXIT_MS);
  }, [current, exiting, state.phase]);

  // Tastatură (pentru test pe laptop și accesibilitate): ← nu, → da
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") decide("like");
      if (e.key === "ArrowLeft") decide("skip");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide]);

  const onDown = (e: React.PointerEvent) => {
    if (exiting) return;
    start.current = { x: e.clientX, id: e.pointerId };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current?.id === e.pointerId) setDrag(e.clientX - start.current.x);
  };
  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    if (drag > SWIPE_PX) decide("like");
    else if (drag < -SWIPE_PX) decide("skip");
    else setDrag(0);
  };

  const dx = exiting === "like" ? 520 : exiting === "skip" ? -520 : drag;
  const likeO = Math.min(Math.max(dx / SWIPE_PX, 0), 1);
  const skipO = Math.min(Math.max(-dx / SWIPE_PX, 0), 1);

  const votingOpen = (state.phase === "voting" || state.phase === "batch2") && state.phase !== closedPhase;
  const closed = closedPhase !== null || state.phase === "learning";

  if (isLoading(state)) return <LoadingScreen />;

  return (
    <main className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)]">
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-widest text-gold">REFREN Loop · Votează</p>
          <h1 className="font-display mt-1 truncate text-xl font-bold">{state.song.title}</h1>
        </div>
        {votingOpen && ready.length > 0 && (
          <p className="shrink-0 font-mono text-sm text-dim" aria-live="polite">
            <span className="text-ink">{Math.min(doneCount + 1, ready.length)}</span> / {ready.length}
          </p>
        )}
      </header>

      {/* Zona cardului: container-query ca să păstrăm 9:16 și pe ecrane scurte */}
      <section className="relative my-4 min-h-0 flex-1" style={{ containerType: "size" }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: "min(100cqw, calc(100cqh * 9 / 16))", aspectRatio: "9 / 16" }}>
          {!votingOpen ? (
            closed ? (
              <Empty title="Votul s-a închis" text="Uită-te pe ecranul mare: AI-ul învață din voturi și pregătește batch 2. Ține pagina deschisă." />
            ) : (
              <Empty title="Votul se deschide curând" text="Clipurile se generează acum. Ține pagina deschisă." />
            )
          ) : !current ? (
            <Empty
              title={ready.length ? "Gata, ai votat tot!" : "Primele clipuri sunt pe drum"}
              text={pending ? `Încă ${pending} ${pending === 1 ? "clip se randează" : "clipuri se randează"}. Apar aici automat.` : "Uită-te pe ecranul mare: vezi cum câștigă clipurile tale."}
            />
          ) : (
            <>
              {next && (
                <div className="absolute inset-0 scale-[0.94] opacity-60 transition-transform" style={{ transform: `scale(${0.94 + 0.06 * Math.max(likeO, skipO)})` }} aria-hidden>
                  <ClipCard key={next.id} clip={next} state={state} active={false} />
                </div>
              )}
              <div
                key={current.id}
                className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing"
                style={{
                  transform: `translateX(${dx}px) rotate(${dx / 22}deg)`,
                  transition: dragging ? "none" : `transform ${EXIT_MS}ms cubic-bezier(.2,.8,.2,1)`,
                }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              >
                <ClipCard clip={current} state={state} active />
                {/* „Ștampilele” apar în timp ce tragi: feedback clar înainte să dai drumul */}
                <Stamp side="left" label="♥ Da" color="var(--gold)" opacity={likeO} />
                <Stamp side="right" label="✕ Nu" color="var(--dim)" opacity={skipO} />
              </div>
            </>
          )}
        </div>
      </section>

      <div className="flex items-center justify-center gap-8">
        <VoteButton kind="skip" disabled={!current || !votingOpen} onClick={() => decide("skip")} />
        <VoteButton kind="like" disabled={!current || !votingOpen} onClick={() => decide("like")} />
      </div>
      <p className={`mt-3 text-center text-xs ${notice ? "text-gold" : "text-dim"}`} role="status" aria-live="polite">
        {notice ?? "Trage cardul sau apasă. ♥ = vot pentru clip."}
      </p>
    </main>
  );
}

function VoteButton({ kind, disabled, onClick }: { kind: "like" | "skip"; disabled: boolean; onClick: () => void }) {
  const like = kind === "like";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={like ? "Îmi place, votez clipul" : "Nu, următorul clip"}
      className={`grid size-[72px] place-items-center rounded-full text-3xl transition-transform active:scale-90 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
        like ? "bg-gold text-bg shadow-[0_10px_30px_-8px_var(--gold)] hover:bg-gold-hi active:bg-gold-hi" : "border-2 border-line bg-card text-dim"
      }`}
    >
      <span aria-hidden>{like ? "♥" : "✕"}</span>
    </button>
  );
}

function Stamp({ side, label, color, opacity }: { side: "left" | "right"; label: string; color: string; opacity: number }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute top-20 ${side === "left" ? "left-5 -rotate-12" : "right-5 rotate-12"} rounded-lg border-4 px-3 py-1 font-mono text-2xl font-medium uppercase tracking-widest`}
      style={{ color, borderColor: color, opacity }}
    >
      {label}
    </span>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid h-full place-items-center rounded-3xl border border-dashed border-line bg-card/50 p-8 text-center">
      <div>
        <p className="font-display text-2xl">{title}</p>
        <p className="mt-3 text-sm text-dim">{text}</p>
      </div>
    </div>
  );
}
