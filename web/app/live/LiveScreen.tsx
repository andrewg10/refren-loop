"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isLoading, useRefrenState, useStale } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { FORMAT_RO, hookToken, type Phase } from "@/lib/contract";
import { clipsOf, formatTallies, hookTallies, leader, liveBatch, pct, resultsBatch, totalVotes, wallOrder } from "@/lib/results";
import { HookStrip } from "@/components/HookStrip";
import { VoteQr } from "@/components/VoteQr";

const PHASES: [Phase, string][] = [["idle", "Așteptare"], ["rendering", "Generare"], ["voting", "Vot"], ["learning", "AI-ul învață"], ["batch2", "Batch 2"]];
const STATUS = { ready: "gata", rendering: "se randează", queued: "în coadă", failed: "eșuat" } as const;
// Iconițe liniare proprii (fără bibliotecă nouă): un path pe ecran
const NAV = [
  { href: "/live", label: "Live", d: "M4 13h4v7H4zM10 4h4v16h-4zM16 9h4v11h-4z" },
  { href: "/wall", label: "Perete", d: "M3 5h18v11H3zM8 20h8M12 16v4" },
  { href: "/vote", label: "Vot", d: "M8 3h8v18H8zM11 18h2" },
  { href: "/results", label: "Rezultate", d: "M7 4h10v5a5 5 0 0 1-10 0zM12 14v5M8 20h8M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" },
  { href: "/raport", label: "Raport", d: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
];

/** Totalul de voturi la fiecare poll (max 2 min), ca să desenăm graficul și ritmul fără endpoint nou. */
function useHistory(total: number) {
  const [h, setH] = useState<number[]>([]);
  useEffect(() => {
    const t = setInterval(() => setH((prev) => [...prev.slice(-119), total]), 1000);
    return () => clearInterval(t);
  }, [total]);
  return h;
}

// Dashboardul operatorului: structura din macheta V1 a lui Mario + stilul „Dashboard V29” din referințele lui Andrei
// (bară laterală cu iconițe, carduri de cifre, bare pilulă, un card plin de accent), pe datele din /api/state.
// Doar citire: fazele se schimbă din ./ops/admin.sh (tokenul de admin nu ajunge în browser).
export function LiveScreen() {
  const state = useRefrenState();
  const stale = useStale();
  const b = liveBatch(state);
  const clips = wallOrder(clipsOf(state, b));
  const total = totalVotes(clips);
  const hist = useHistory(total);
  if (isLoading(state)) return <LoadingScreen />;

  const ready = clips.filter((c) => c.status === "ready").length;
  const lead = leader(clips);
  const hooks = hookTallies(state, clips);
  const topHook = hooks.reduce<(typeof hooks)[number] | null>((m, t) => (t.votes > (m?.votes ?? 0) ? t : m), null);
  const formats = formatTallies(clips);
  const maxFmt = Math.max(1, ...formats.map((f) => f.votes));
  const at = PHASES.findIndex(([p]) => p === state.phase);
  const perMin = hist.length ? Math.max(0, total - hist[Math.max(0, hist.length - 60)]) : 0;
  const learning = state.learnings.find((l) => l.batch === resultsBatch(state));

  return (
    <div className="flex min-h-dvh w-full">
      <nav className="sticky top-0 flex h-dvh w-16 shrink-0 flex-col items-center gap-2 border-r border-line py-4" aria-label="Ecrane">
        <Link href="/" className="mb-3 grid size-10 place-items-center rounded-xl bg-accent font-display text-lg font-extrabold text-bg" aria-label="REFREN Loop, meniu">R</Link>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} title={n.label} aria-label={n.label} aria-current={n.href === "/live" ? "page" : undefined}
            className={`grid size-10 place-items-center rounded-xl hover:bg-card hover:text-ink ${n.href === "/live" ? "bg-card text-ink ring-1 ring-line" : "text-dim"}`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n.d} /></svg>
          </Link>
        ))}
      </nav>

      <main className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-label text-xs uppercase tracking-widest text-dim">Sesiune live · batch {b} · {state.song.artist}</p>
            <h1 className="mt-1 truncate font-display text-4xl font-extrabold leading-none">{state.song.title}</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-2 rounded-full border border-line px-3 py-2 font-label text-xs uppercase tracking-widest" role="status">
              <span className={`size-2 rounded-full ${stale ? "bg-dim" : "breathe bg-accent"}`} />
              {stale ? "reconectare…" : PHASES[at]?.[1] ?? state.phase}
            </span>
            <Link href="/wall" target="_blank" className="rounded-full bg-ink px-4 py-2 font-semibold text-bg">Deschide peretele ↗</Link>
          </div>
        </header>

        {/* Cifrele mari */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Voturi" value={total} note={`${clips.length} clipuri în batch ${b}`}>
            <Spark data={hist} />
          </Stat>
          <Stat label="Ritm" value={perMin} note="voturi în ultimul minut" />
          <Stat label="Clipuri gata" value={`${ready}/${clips.length}`} note={ready === clips.length ? "toate randate" : "se randează restul"}>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-line"><div className="bar-grow h-full rounded-full bg-ink" style={{ width: `${pct(ready, clips.length)}%` }} /></div>
          </Stat>
          <Stat label="Fază" value={`${at + 1}/5`} note={PHASES[at]?.[1] ?? state.phase}>
            <ol className="flex w-full gap-1" aria-label="Fazele demo-ului">
              {PHASES.map(([p, name], i) => <li key={p} title={name} className={`h-1.5 flex-1 rounded-full ${i === at ? "bg-accent" : i < at ? "bg-ink" : "bg-line"}`} />)}
            </ol>
          </Stat>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_1.6fr_1fr]">
          {/* Bare pilulă pe format */}
          <div className="card flex min-h-64 flex-col p-5">
            <p className="font-label text-xs uppercase tracking-widest text-dim">Voturi pe format</p>
            <div className="mt-4 flex flex-1 items-end gap-3">
              {formats.map((f, i) => (
                <div key={f.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className={`font-display text-xl font-extrabold ${i === 0 && f.votes ? "text-accent" : ""}`}>{f.votes}</span>
                  <div className="flex w-full max-w-14 flex-1 items-end rounded-full bg-line/60 p-1">
                    <div className={`bar-grow w-full rounded-full ${i === 0 && f.votes ? "bg-accent" : "bg-ink"}`} style={{ height: `${Math.max(8, (f.votes / maxFmt) * 100)}%` }} />
                  </div>
                  <span className="truncate font-label text-[11px] uppercase tracking-wider text-dim">{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hook-urile din piesă */}
          <div className="card flex flex-col p-5">
            <p className="mb-4 font-label text-xs uppercase tracking-widest text-dim">Hook-urile din piesă</p>
            <HookStrip state={state} top={topHook?.id} height="72px" />
            <ul className="mt-4 flex flex-1 flex-col justify-end gap-2.5">
              {hooks.map((t) => (
                <li key={t.id} className="flex items-center gap-3 text-sm">
                  <span className={`w-5 font-bold ${topHook?.id === t.id ? "text-accent" : ""}`}>{t.letter}</span>
                  <span className="min-w-0 flex-1 truncate text-dim">{t.reason}</span>
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-line"><div className={`bar-grow h-full rounded-full ${topHook?.id === t.id ? "bg-accent" : "bg-ink"}`} style={{ width: `${t.share}%` }} /></div>
                  <span className="w-10 text-right font-semibold">{t.share}%</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cardul plin: clipul care conduce */}
          <div className="lift flex flex-col rounded-[var(--radius-card)] bg-accent p-5 text-bg">
            <p className="font-label text-xs font-semibold uppercase tracking-widest">Conduce acum</p>
            {lead ? (
              <>
                <p className="mt-3 font-display text-2xl font-extrabold leading-tight text-balance">„{lead.moment_ro}”</p>
                <p className="mt-2 text-sm font-medium">Hook {hookToken(state, lead.hook_id).letter} · {FORMAT_RO[lead.format]} · text generat cu AI</p>
                <p className="mt-auto flex items-baseline justify-between pt-4">
                  <span key={lead.votes} className="bump font-display text-6xl font-extrabold leading-none">{lead.votes}</span>
                  <span className="font-display text-2xl font-extrabold">{pct(lead.votes, total)}%</span>
                </p>
              </>
            ) : (
              <p className="mt-3 font-display text-2xl font-extrabold leading-tight">Niciun vot încă</p>
            )}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          {/* Clasament */}
          <div className="card p-5">
            <p className="mb-2 font-label text-xs uppercase tracking-widest text-dim">Clasament clipuri · texte generate cu AI</p>
            <ol className="divide-y divide-line">
              {clips.map((c, i) => (
                <li key={c.id} className="flex items-center gap-4 py-2 text-sm">
                  <span className="w-5 text-right font-label text-xs text-dim">{i + 1}</span>
                  <span className={`w-24 shrink-0 font-label text-[11px] uppercase tracking-wider ${lead?.id === c.id ? "text-accent" : "text-dim"}`}>{hookToken(state, c.hook_id).letter} · {FORMAT_RO[c.format]}</span>
                  <span className="min-w-0 flex-1 truncate">{c.moment_ro}</span>
                  {c.status !== "ready" && <span className="breathe shrink-0 font-label text-xs text-dim">{STATUS[c.status]}</span>}
                  <div className="hidden h-1.5 w-32 shrink-0 overflow-hidden rounded-full bg-line sm:block"><div className={`bar-grow h-full rounded-full ${lead?.id === c.id ? "bg-accent" : "bg-ink"}`} style={{ width: `${pct(c.votes, total)}%` }} /></div>
                  <span className={`w-8 shrink-0 text-right font-display text-base font-extrabold ${lead?.id === c.id ? "text-accent" : ""}`}>{c.votes}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-4">
            <div className="card flex items-center gap-4 p-5">
              <div className="w-28 shrink-0 [&_figcaption]:hidden"><VoteQr url={state.vote_url} /></div>
              <div className="min-w-0">
                <p className="font-label text-xs uppercase tracking-widest text-dim">Publicul intră pe</p>
                <p className="mt-1 break-all text-sm font-semibold">{state.vote_url.replace(/^https?:\/\//, "")}</p>
              </div>
            </div>
            <div className="card flex-1 border-l-4 !border-l-accent p-5">
              <p className="font-label text-xs uppercase tracking-widest text-dim">Ce a învățat Claude · text AI</p>
              <p className={`mt-2 leading-snug ${learning ? "text-lg font-semibold" : "text-dim"}`}>{learning ? learning.text_ro : "Lecția apare după ce se închide votul."}</p>
            </div>
            <p className="text-xs text-dim">Fazele se schimbă din terminal: <span className="text-ink">./ops/admin.sh</span></p>
          </div>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, note, children }: { label: string; value: string | number; note: string; children?: React.ReactNode }) {
  return (
    <div className="card lift flex flex-col gap-1 p-5">
      <p className="font-label text-xs uppercase tracking-widest text-dim">{label}</p>
      <p key={value} className="bump self-start font-display text-5xl font-extrabold leading-none">{value}</p>
      <p className="text-sm text-dim">{note}</p>
      {children && <div className="mt-auto flex h-8 items-end pt-2">{children}</div>}
    </div>
  );
}

/** Linia voturilor din ultimele 2 minute (de când e deschisă pagina). */
function Spark({ data }: { data: number[] }) {
  if (data.length < 2) return <div className="h-px w-full bg-line" />;
  const min = data[0], span = Math.max(1, data[data.length - 1] - min);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${22 - ((v - min) / span) * 20}`).join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-6 w-full" role="img" aria-label="Voturi în ultimele două minute">
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
