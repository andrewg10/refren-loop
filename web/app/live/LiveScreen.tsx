"use client";
import Link from "next/link";
import { isLoading, useRefrenState, useStale } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { FORMAT_RO, hookToken, type Phase } from "@/lib/contract";
import { clipsOf, hookTallies, leader, liveBatch, totalVotes, wallOrder } from "@/lib/results";
import { HookStrip } from "@/components/HookStrip";
import { VoteQr } from "@/components/VoteQr";

const PHASES: [Phase, string][] = [["idle", "Așteptare"], ["rendering", "Generare clipuri"], ["voting", "Vot"], ["learning", "AI-ul învață"], ["batch2", "Batch 2"]];
const STATUS = { ready: "gata", rendering: "se randează", queued: "în coadă", failed: "eșuat" } as const;

// Consola operatorului, după macheta V1 a lui Mario („Consolă de regie”), pe datele din /api/state.
// Doar citire: fazele se schimbă din ./ops/admin.sh (tokenul de admin nu ajunge în browser).
// shortcut: fără lista de piese, istoric și butoane de fază; cer endpoint-uri care nu sunt în CONTRACT.
export function LiveScreen() {
  const state = useRefrenState();
  const stale = useStale();
  if (isLoading(state)) return <LoadingScreen />;

  const b = liveBatch(state);
  const clips = wallOrder(clipsOf(state, b));
  const total = totalVotes(clips);
  const lead = leader(clips);
  const tallies = hookTallies(state, clips);
  const topHook = tallies.reduce<(typeof tallies)[number] | null>((m, t) => (t.votes > (m?.votes ?? 0) ? t : m), null);
  const at = PHASES.findIndex(([p]) => p === state.phase);

  return (
    <main className="flex min-h-dvh w-full flex-col">
      <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <p className="flex items-baseline gap-3">
          <Link href="/" className="font-display text-xl font-extrabold">REFREN Loop</Link>
          <span className="font-label text-xs uppercase tracking-widest text-dim">Consolă live</span>
        </p>
        <p className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-2 font-label text-xs uppercase tracking-widest text-dim" role="status">
            <span className={`size-2 rounded-full ${stale ? "bg-dim" : "bg-accent"}`} />
            {stale ? "reconectare…" : "live"}
          </span>
          <Link href="/raport" className="rounded-xl border border-line px-4 py-2.5">Raport</Link>
          <Link href="/wall" target="_blank" className="rounded-xl border border-line px-4 py-2.5">Deschide peretele ↗</Link>
        </p>
      </nav>

      <div className="flex flex-1 flex-wrap">
        <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 px-8 py-6">
          <header>
            <p className="font-label text-xs uppercase tracking-widest text-dim">Batch {b} · {clips.length} clipuri · {state.song.artist}</p>
            <h1 className="mt-2 font-display text-6xl font-extrabold leading-none">{state.song.title}</h1>
          </header>

          <div className="border-y border-line py-5">
            <p className="mb-3 font-label text-xs uppercase tracking-widest text-dim">Hook-urile din piesă</p>
            <HookStrip state={state} top={topHook?.id} height="64px" />
            <ul className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-3">
              {tallies.map((t) => (
                <li key={t.id} className="flex gap-2">
                  <span className={topHook?.id === t.id ? "font-bold text-accent" : "font-bold"}>{t.letter} · {t.votes}</span>
                  <span className="min-w-0 truncate text-dim">{t.reason}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 font-label text-xs uppercase tracking-widest text-dim">Clipuri · batch {b}</p>
            <ul className="divide-y divide-line">
              {clips.map((c) => (
                <li key={c.id} className="flex items-baseline gap-4 py-2.5">
                  <span className={`w-28 shrink-0 font-label text-xs uppercase tracking-widest ${lead?.id === c.id ? "text-accent" : "text-dim"}`}>{hookToken(state, c.hook_id).letter} · {FORMAT_RO[c.format]}</span>
                  <span className="min-w-0 flex-1 truncate">{c.moment_ro}</span>
                  <span className="shrink-0 font-label text-xs text-dim">{STATUS[c.status]}</span>
                  <span className={`w-10 shrink-0 text-right font-display text-lg font-extrabold ${lead?.id === c.id ? "text-accent" : ""}`}>{c.votes}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-label text-xs uppercase tracking-widest text-dim">Text generat cu AI pe fiecare clip</p>
          </div>
        </section>

        <aside className="flex max-w-sm flex-[1_1_300px] flex-col gap-5 border-l border-line px-6 py-6">
          <div>
            <p className="mb-2 font-label text-xs uppercase tracking-widest text-dim">Faze</p>
            <ol>
              {PHASES.map(([p, name], i) => (
                <li key={p} className={`flex items-center gap-3 py-1.5 ${i === at ? "font-semibold text-ink" : "text-dim"}`} aria-current={i === at ? "step" : undefined}>
                  <span className={`size-2 rounded-full ${i === at ? "bg-accent" : i < at ? "bg-ink" : "bg-line"}`} />
                  {name}
                </li>
              ))}
            </ol>
          </div>
          <div className="border-t border-line pt-5">
            <p className="font-label text-xs uppercase tracking-widest text-dim">Voturi</p>
            <p key={total} className="bump font-display text-7xl font-extrabold leading-none">{total}</p>
          </div>
          <div className="border-t border-line pt-5">
            <p className="mb-2 font-label text-xs uppercase tracking-widest text-dim">Conduce</p>
            <p>{lead ? `${hookToken(state, lead.hook_id).letter} · ${FORMAT_RO[lead.format]} · ${lead.votes} ${lead.votes === 1 ? "vot" : "voturi"}` : "Niciun vot încă"}</p>
          </div>
          <div className="w-40 border-t border-line pt-5 [&_figcaption]:hidden"><VoteQr url={state.vote_url} /></div>
          <p className="mt-auto text-sm text-dim">Fazele se schimbă din terminal: <span className="text-ink">./ops/admin.sh</span></p>
        </aside>
      </div>
    </main>
  );
}
