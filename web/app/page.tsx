import Link from "next/link";
import { AppShell } from "@/components/AppShell";

// Meniu de demo: de aici deschizi fiecare ecran pe dispozitivul potrivit.
const SCREENS = [
  { href: "/wall", title: "Perete", note: "Pe proiector, pe tot ecranul (F11). Se schimbă singur după fază.", primary: true },
  { href: "/vote", title: "Telefon", note: "Ecranul de vot. Publicul intră din codul QR de pe perete." },
  { href: "/results", title: "Rezultate", note: "Clipul câștigător, ce am învățat, hook-urile și batch 2." },
  { href: "/live", title: "Dashboard live", note: "Pentru operator, pe laptop: voturi, ritm, clasament, lider." },
  { href: "/raport", title: "Raport", note: "Sesiunea curentă pe alb, bună de printat sau PDF." },
];

export default function Home() {
  return (
    <AppShell active="/">
    <main className="flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 p-8">
      <header>
        <p className="font-label text-xs uppercase tracking-widest text-dim">Ventira Studio · Hackstage</p>
        <h1 className="mt-3 font-display text-5xl font-bold">REFREN Loop</h1>
        <p className="mt-3 text-lg text-dim">O melodie intră. Clipurile ies. Publicul votează.</p>
      </header>

      <nav className="grid gap-4 sm:grid-cols-3">
        {SCREENS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className={`card flex min-h-48 flex-col p-6 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${s.primary ? "card-lead" : ""}`}
          >
            <span className="font-display text-3xl font-bold">{s.title}</span>
            <span className="mt-3 text-sm text-dim">{s.note}</span>
            <span className={`mt-auto pt-6 font-label text-sm ${s.primary ? "text-accent" : "text-ink"}`}>{s.href} →</span>
          </Link>
        ))}
      </nav>

      <p className="font-label text-xs text-dim">
        Repetiție fără worker: adaugă <span className="text-ink">?faza=voting</span>, <span className="text-ink">learning</span> sau <span className="text-ink">batch2</span> la link.
      </p>
    </main>
    </AppShell>
  );
}
