"use client";
import Link from "next/link";
import { isLoading, useRefrenState } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { clipsOf, conclusion, formatTallies, hookTallies, leader, pct, resultsBatch, totalVotes } from "@/lib/results";
import { HookStrip } from "@/components/HookStrip";

// Hârtie albă peste tokenii de culoare (raportul V1 al lui Mario): aceleași componente, alt set de variabile.
const PAPER = { "--bg": "#f7f7f5", "--card": "#fff", "--ink": "#222f30", "--dim": "#5e6b6b", "--line": "#d6d6d1", "--accent": "#d6304f" } as React.CSSProperties;

// Raportul sesiunii curente, pe alb, bun de printat (Cmd+P => PDF).
// shortcut: doar sesiunea din /api/state; istoricul cere un endpoint care nu e în CONTRACT.
export function RaportScreen() {
  const state = useRefrenState();
  if (isLoading(state)) return <LoadingScreen />;

  const b = resultsBatch(state);
  const clips = clipsOf(state, b);
  const total = totalVotes(clips);
  const win = leader(clips);
  const hooks = hookTallies(state, clips);
  const topHook = hooks.reduce<(typeof hooks)[number] | null>((m, t) => (t.votes > (m?.votes ?? 0) ? t : m), null);
  const formats = formatTallies(clips);
  const learning = state.learnings.find((l) => l.batch === b);
  const batch2 = clipsOf(state, 2).length;

  return (
    <div style={PAPER} className="min-h-dvh bg-bg text-ink">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-8 py-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 print:hidden">
          <p className="flex items-baseline gap-3">
            <Link href="/" className="font-display text-xl font-extrabold">REFREN Loop</Link>
            <span className="font-label text-xs uppercase tracking-widest text-dim">Raport sesiune</span>
          </p>
          <button type="button" onClick={() => window.print()} className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-bg">Descarcă PDF</button>
        </nav>

        <header>
          <p className="font-label text-xs uppercase tracking-widest text-dim">{state.song.title} · {state.song.artist} · batch {b}</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold leading-[1.05] text-balance sm:text-6xl">{conclusion(state, win)}</h1>
          {win && <p className="mt-4 text-lg text-dim">{win.votes} din {total} voturi au mers la clipul „{win.moment_ro}”.</p>}
        </header>

        <blockquote className="border-l-4 border-accent bg-card px-6 py-5">
          <p className="font-label text-xs uppercase tracking-widest text-dim">Ce a învățat Claude · text generat cu AI</p>
          <p className="mt-2 text-xl leading-snug">{learning ? `„${learning.text_ro}”` : "Lecția apare după închiderea votului."}</p>
        </blockquote>

        <dl className="grid grid-cols-2 divide-line border-y border-line sm:grid-cols-4 sm:divide-x">
          {[["Voturi", total], ["Clipuri testate", batch2 ? `${clips.length} + ${batch2}` : clips.length], ["Top hook", topHook?.letter ?? "—"], ["Top format", formats[0]?.votes ? formats[0].label : "—"]].map(([k, v]) => (
            <div key={k} className="px-4 py-5 first:pl-0">
              <dt className="font-label text-xs uppercase tracking-widest text-dim">{k}</dt>
              <dd className="mt-1 font-display text-4xl font-extrabold">{v}</dd>
            </div>
          ))}
        </dl>

        <section>
          <h2 className="mb-3 font-display text-2xl font-bold">Unde sunt hook-urile în piesă</h2>
          <HookStrip state={state} top={topHook?.id} height="64px" />
        </section>

        <section className="grid gap-10 sm:grid-cols-2">
          <Bars title="Voturi pe hook" rows={hooks.map((t) => ({ id: t.id, label: `${t.letter} · ${t.reason}`, votes: t.votes }))} total={total} />
          <Bars title="Voturi pe format" rows={formats} total={total} />
        </section>

        <p className="font-label text-xs uppercase tracking-widest text-dim">Textele de pe clipuri și lecția sunt generate cu AI · Ventira Studio</p>
      </main>
    </div>
  );
}

function Bars({ title, rows, total }: { title: string; rows: { id: string; label: string; votes: number }[]; total: number }) {
  const max = Math.max(1, ...rows.map((r) => r.votes));
  return (
    <div>
      <h2 className="mb-3 font-display text-2xl font-bold">{title}</h2>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.id}>
            <p className="flex justify-between gap-4 text-sm"><span className="min-w-0 truncate">{r.label}</span><span className="shrink-0 font-semibold">{r.votes} · {pct(r.votes, total)}%</span></p>
            <div className="mt-1 h-2 rounded-full bg-line"><div className={`h-full rounded-full ${r.votes === max && r.votes > 0 ? "bg-accent" : "bg-ink"}`} style={{ width: `${(r.votes / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
