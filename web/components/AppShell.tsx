import Link from "next/link";
import { PresentButton } from "./PresentButton";

// Iconițe liniare proprii (fără bibliotecă nouă): un path pe ecran
const REGIE = [
  { href: "/", label: "Acasă", d: "M4 11l8-7 8 7v9h-5v-6h-6v6H4z" },
  { href: "/live", label: "Dashboard live", d: "M4 13h4v7H4zM10 4h4v16h-4zM16 9h4v11h-4z" },
  { href: "/editor", label: "Editor clipuri", d: "M3 6h18M3 12h18M3 18h18M8 4v4M15 10v4M11 16v4" },
  { href: "/raport", label: "Raport", d: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
];
const PUBLIC = [
  { href: "/wall", label: "Perete", d: "M3 5h18v11H3zM8 20h8M12 16v4" },
  { href: "/vote", label: "Vot pe telefon", d: "M8 3h8v18H8zM11 18h2" },
  { href: "/results", label: "Rezultate", d: "M7 4h10v5a5 5 0 0 1-10 0zM12 14v5M8 20h8M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" },
];

/** Cadrul comun al tuturor ecranelor: bară laterală cu aceleași linkuri peste tot, în același tab.
    Pe proiector: butonul „Prezentare” (fullscreen) ascunde bara. Pe telefoane reale bara nu apare deloc. */
export function AppShell({ active, children }: { active: string; children: React.ReactNode }) {
  const item = (n: (typeof REGIE)[number]) => (
    <Link key={n.href} href={n.href} title={n.label} aria-current={n.href === active ? "page" : undefined}
      className={`flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-medium hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-accent ${n.href === active ? "bg-card text-ink ring-1 ring-line" : "text-dim"}`}>
      <svg viewBox="0 0 24 24" width="20" height="20" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={n.d} /></svg>
      <span className="hidden min-w-0 flex-1 truncate xl:block">{n.label}</span>
    </Link>
  );
  const group = "mb-1 mt-5 hidden px-2.5 font-label text-[11px] uppercase tracking-widest text-dim xl:block";
  return (
    <div className="flex min-h-dvh w-full">
      <nav data-rail className="sticky top-0 flex h-dvh w-16 max-sm:hidden shrink-0 flex-col gap-1 border-r border-line bg-bg p-3 text-ink xl:w-56 print:hidden" aria-label="Ecrane">
        <Link href="/" className="flex items-center gap-3" aria-label="REFREN Loop, acasă">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent font-display text-lg font-extrabold text-bg">R</span>
          <span className="hidden font-display text-lg font-extrabold xl:block">REFREN Loop</span>
        </Link>
        <p className={group}>Regie</p>
        <div className="mt-3 flex flex-col gap-1 xl:mt-0">{REGIE.map((n) => item(n))}</div>
        <p className={group}>Ecrane public</p>
        <div className="mt-3 flex flex-col gap-1 border-t border-line pt-3 xl:mt-0 xl:border-0 xl:pt-0">{PUBLIC.map((n) => item(n))}</div>
        <PresentButton />
        <p className="hidden px-2.5 text-xs text-dim xl:block">Ventira Studio · Hackstage</p>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
