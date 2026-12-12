export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-gold">Hackstage · Jackpot</p>
      <h1 className="font-display mt-2 text-4xl font-bold">REFREN Loop</h1>
      <p className="mt-3 text-dim">O melodie intră. Douăsprezece clipuri ies. Publicul votează.</p>
      <div className="mt-6 flex gap-2">
        {[["A", "bg-hook-a"], ["B", "bg-hook-b"], ["C", "bg-hook-c"]].map(([k, c]) => (
          <span key={k} className={`${c} grid size-8 place-items-center rounded-full font-bold text-bg`}>{k}</span>
        ))}
      </div>
      <p className="mt-6 font-display">ăâîșț ĂÂÎȘȚ — Noapte Albă</p>
    </main>
  );
}
