// Fundal neutru până vine primul /api/state: fără titlul „Piesa demo” din mock, fără clipuri, fără QR greșit.
export function LoadingScreen() {
  return (
    <main className="grid h-dvh w-full place-items-center" aria-busy="true">
      <p className="breathe font-label text-sm uppercase tracking-widest text-dim">REFREN Loop</p>
      <span className="sr-only">Se încarcă</span>
    </main>
  );
}
