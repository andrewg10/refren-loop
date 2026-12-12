"use client";
import Link from "next/link";
import { isLoading, useRefrenState } from "@/lib/useRefrenState";
import { clipsOf, leader, liveBatch, pct, totalVotes } from "@/lib/results";
import { WallClip } from "@/components/WallClip";

// Pagina de deschidere a demo-ului: așezarea din moodboard-ul premium (titlu mare și subțire, un singur obiect erou,
// nav pilulă, etichete mono), pe paleta aplicației (negru, alb, coral). Andrei, 12 Dec: paleta deschisă/verzuie era în afara contextului.
const label = "inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-dim before:size-[7px] before:rounded-[2px] before:bg-accent";
const pill = "rounded-lg px-3 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[.06em]";
const LINES = ["O melodie intră.", "Clipurile ies.", "Sala votează."];

export function HomeHero() {
  const state = useRefrenState();
  const clips = isLoading(state) ? [] : clipsOf(state, liveBatch(state)).filter((c) => c.status === "ready");
  const hero = leader(clips) ?? clips[0];
  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-bg text-ink">
      <div className="orb pointer-events-none absolute right-[4vw] top-[6vh] size-[62vmin] rounded-full opacity-30 blur-[90px]" style={{ background: "radial-gradient(circle at 35% 35%,#ff4d6d,#7a1f33 55%,transparent 72%)" }} />
      <div className="orb pointer-events-none absolute right-[26vw] top-[34vh] size-[44vmin] rounded-full opacity-15 blur-[90px] [animation-direction:alternate-reverse]" style={{ background: "radial-gradient(circle at 60% 40%,#ffffff,#666 55%,transparent 72%)" }} />

      <nav className="relative mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-6 pt-4" aria-label="Ecrane">
        <span className="text-lg font-semibold tracking-tight">REFREN Loop</span>
        <div className="flex gap-1 rounded-xl border border-line bg-card/70 p-[5px] backdrop-blur-md">
          {[["Perete", "/wall"], ["Vot", "/vote"], ["Rezultate", "/results"], ["Raport", "/raport"]].map(([l, h]) => <Link key={h} href={h} className={`${pill} hover:bg-line max-sm:hidden`}>{l}</Link>)}
          <Link href="/live" className={`${pill} bg-ink text-bg`}>Dashboard</Link>
        </div>
      </nav>

      <main className="relative mx-auto grid min-h-[calc(100dvh-80px)] max-w-[1180px] items-end gap-10 px-6 pb-14 pt-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className={label}>Ventira Studio · Hackstage · 13.12.2026</p>
          <h1 className="mt-6 text-[clamp(44px,5.4vw,92px)] font-normal leading-[1.02] tracking-[-0.03em]">
            {LINES.map((t, i) => (
              <span key={t} className="block overflow-hidden pb-[.14em] -mb-[.14em]">
                <span className={`line-rise block ${i === 2 ? "text-accent" : ""}`} style={{ animationDelay: `${i * 90}ms` }}>{t}</span>
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-md text-lg text-dim">AI-ul găsește refrenele, face douăsprezece clipuri și învață din voturile publicului, în direct.</p>
          <Link href="/wall" className="mt-8 inline-block rounded-lg bg-ink px-5 py-3.5 font-mono text-xs font-medium uppercase tracking-[.06em] text-bg transition-transform active:scale-[.97]">Pornește peretele →</Link>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-5">
            {[["01", "Găsește hook-urile"], ["02", "Generează clipurile"], ["03", "Învață din voturi"]].map(([n, t]) => <p key={n} className="text-sm"><span className={label}>{n}</span><span className="mt-2 block">{t}</span></p>)}
          </div>
        </div>
        {/* obiectul erou: telefonul cu clipul lider */}
        <div className="mx-auto h-[min(76vh,720px)] w-[min(37vh,350px)] text-ink [&_footer]:hidden">
          {hero && <WallClip clip={hero} state={state} share={pct(hero.votes, totalVotes(clips))} lead={false} />}
        </div>
      </main>
    </div>
  );
}
