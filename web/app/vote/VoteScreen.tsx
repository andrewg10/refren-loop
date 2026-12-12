"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isLoading, sendVote, useRefrenState } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import type { Phase } from "@/lib/contract";
import { ClipCard } from "./ClipCard";
import { feedOf } from "@/components/FeedChrome";
import { liveBatch } from "@/lib/results";
import { useDemoPhase } from "@/lib/useDemoPhase";
import { PhoneSwitch, usePhone } from "@/lib/phone";

type Decision = "like" | "skip";
const STORE = "refren_decisions";
const RUN_STORE = "refren_run_id"; // run_id-ul pentru care sunt valabile deciziile din STORE

export function VoteScreen() {
  const state = useDemoPhase(useRefrenState());
  const ph = usePhone();
  const [decided, setDecided] = useState<Record<string, Decision>>({});
  // 409 de la /api/vote: votul e închis chiar dacă polling-ul încă arată faza veche
  const [closedPhase, setClosedPhase] = useState<Phase | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
  const doneCount = ready.length - queue.length;

  const [confirm, setConfirm] = useState<string | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    if (!confirm) return;
    const t = setTimeout(() => setConfirm(null), 1400);
    return () => clearTimeout(t);
  }, [confirm]);

  const save = (next: Record<string, Decision>) => { localStorage.setItem(STORE, JSON.stringify(next)); return next; };

  const decide = useCallback((d: Decision) => {
    if (!current || lock.current) return;
    lock.current = true;
    setTimeout(() => { lock.current = false; }, 350); // anti dublu-tap
    const id = current.id;
    const phaseNow = state.phase;
    setDecided((prev) => save({ ...prev, [id]: d })); // optimist: trecem la clipul următor imediat
    setConfirm(d === "like" ? "Vot înregistrat: aș posta ✓" : "Ai trecut peste acest clip");
    navigator.vibrate?.(12);
    if (d !== "like") return;
    sendVote(id).then((res) => {
      if (res === "ok" || res === "unknown_clip") return; // 404: clipul nu mai există, nu-l readucem
      // votul nu s-a numărat: scoatem decizia, ca să nu pară votat
      setConfirm(null);
      setDecided((prev) => {
        if (!(id in prev)) return prev;
        const { [id]: _, ...rest } = prev; // eslint-disable-line @typescript-eslint/no-unused-vars
        return save(rest);
      });
      if (res === "closed") setClosedPhase(phaseNow);
      else if (res === "too_fast") setNotice("Prea repede. Mai încearcă peste câteva secunde.");
      else setNotice("Votul nu a ajuns. Încearcă din nou.");
    });
  }, [current, state.phase]);

  // Înapoi: doar la clipul anterior la care ai spus „nu” (un vot „aș posta” trimis nu se mai poate retrage)
  const prevSkipped = [...ready].reverse().find((c) => decided[c.id] === "skip" && (!current || ready.indexOf(c) < ready.indexOf(current)));
  const goBack = () => {
    if (!prevSkipped) return;
    setDecided((prev) => { const { [prevSkipped.id]: _, ...rest } = prev; return save(rest); }); // eslint-disable-line @typescript-eslint/no-unused-vars
  };

  // Tastatură (pentru test pe laptop și accesibilitate): ← nu aș posta, → aș posta
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") decide("like");
      if (e.key === "ArrowLeft") decide("skip");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide]);

  const votingOpen = (state.phase === "voting" || state.phase === "batch2") && state.phase !== closedPhase;
  const closed = closedPhase !== null || state.phase === "learning";

  if (isLoading(state)) return <LoadingScreen />;

  const pos = Math.min(doneCount + 1, ready.length);

  // Telefon real (<640px): clipul umple ecranul ca un reel, antetul și butoanele stau peste el.
  // Desktop: același arbore, cu rama de telefon și butoanele dedesubt (clasele max-sm: fac diferența, video-ul nu se re-montează).
  return (
    <main className="relative mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)] max-sm:max-w-none max-sm:p-0">
      <header className="max-sm:absolute max-sm:inset-x-0 max-sm:top-0 max-sm:z-20 max-sm:px-4 max-sm:pt-[max(env(safe-area-inset-top),0.75rem)]">
        {votingOpen && ready.length > 0 && (
          <div className="flex h-1 gap-1" aria-hidden>
            {ready.map((c) => (
              <span key={c.id} className={`flex-1 rounded-full ${decided[c.id] ? "bg-ink" : c.id === current?.id ? "bg-ink/50" : "bg-ink/20"}`} />
            ))}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="truncate font-label text-[11px] font-semibold uppercase tracking-widest text-ink">REFREN Loop · {state.song.title}</p>
          {votingOpen && ready.length > 0 && (
            <p className="shrink-0 font-label text-xs text-dim" aria-live="polite">Clipul <span className="text-ink">{current ? pos : ready.length}</span> din {ready.length}</p>
          )}
          {/* unealtă de regie: doar pe desktop */}
          <PhoneSwitch className="max-sm:hidden" />
        </div>
      </header>

      <section className="relative my-3 min-h-0 flex-1 max-sm:absolute max-sm:inset-0 max-sm:my-0" style={{ containerType: "size" }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-sm:!aspect-auto max-sm:!h-full max-sm:!w-full" style={{ width: `calc(min(100cqw, 100cqh * ${ph.ratio}) * ${ph.scale})`, aspectRatio: `${ph.w} / ${ph.h}` }}>
          {!votingOpen ? (
            closed ? (
              <Empty title="Votul s-a închis" text="Mulțumim! Uită-te pe ecranul mare: AI-ul învață din voturi și pregătește batch 2. Ține pagina deschisă." />
            ) : (
              <Empty title="Votul se deschide curând" text="Clipurile se generează acum. Ține pagina deschisă." />
            )
          ) : !current ? (
            <Empty
              title={ready.length ? "Gata, ai votat tot. Mulțumim!" : "Primele clipuri sunt pe drum"}
              text={pending ? `Încă ${pending} ${pending === 1 ? "clip se randează" : "clipuri se randează"}. Apar aici automat.` : "Uită-te pe ecranul mare: vezi cum câștigă clipurile."}
            />
          ) : (
            <ClipCard key={current.id} clip={current} state={state} active feed={feedOf(ready.indexOf(current))} onLike={() => decide("like")} />
          )}
          {confirm && (
            <p className="phase-in pointer-events-none absolute inset-x-4 top-[24%] z-20 rounded-xl bg-bg/90 px-4 py-3 text-center text-sm font-medium text-ink ring-1 ring-ink/40" role="status">{confirm}</p>
          )}
        </div>
      </section>

      <div className="max-sm:absolute max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-20 max-sm:bg-gradient-to-t max-sm:from-bg max-sm:via-bg/85 max-sm:to-transparent max-sm:px-4 max-sm:pt-10 max-sm:pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <h1 className="mb-3 font-display text-xl font-extrabold leading-snug max-sm:mb-2 max-sm:text-base">
          {votingOpen && ready.length > 0 ? "Ai posta acest clip pe contul tău?" : "Votează clipurile"}
        </h1>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => decide("skip")}
            disabled={!current || !votingOpen}
            className="h-14 rounded-full border border-ink/40 bg-bg/60 px-3 text-base font-semibold text-ink backdrop-blur transition-transform active:scale-[0.97] disabled:opacity-30"
          >
            Nu aș posta
          </button>
          <button
            type="button"
            onClick={() => decide("like")}
            disabled={!current || !votingOpen}
            className="h-14 rounded-full bg-accent px-3 text-base font-bold text-bg transition-transform hover:bg-accent-hi active:scale-[0.97] active:bg-accent-hi disabled:opacity-30 focus-visible:outline-ink"
          >
            Aș posta
          </button>
        </div>
        <div className="mt-2 flex min-h-6 items-center justify-between gap-3 text-xs">
          <p className={notice ? "text-accent-hi" : "text-dim"} role="status" aria-live="polite">
            {notice ?? "Un singur vot pe clip. Poți trece mai departe oricând."}
          </p>
          {votingOpen && prevSkipped && (
            <button type="button" onClick={goBack} className="shrink-0 text-dim underline underline-offset-2">
              ← Înapoi la clipul anterior
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid h-full place-items-center rounded-3xl border border-dashed border-line bg-card/50 p-8 text-center max-sm:rounded-none max-sm:border-0">
      <div>
        <p className="font-display text-2xl font-bold">{title}</p>
        <p className="mt-3 text-sm text-dim">{text}</p>
      </div>
    </div>
  );
}
