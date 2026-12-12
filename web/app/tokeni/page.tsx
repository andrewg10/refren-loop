const BARS = [
  ["A", 62], ["B", 88], ["C", 47], ["D", 30], ["E", 71], ["F", 54],
];

export default function TokenTest() {
  const pct = 72;
  return (
    <main className="mx-auto w-full max-w-md space-y-4 p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-gold">Test tokeni · nu e ecranul final</p>
      <h1 className="font-display text-4xl font-bold">REFREN Loop</h1>
      <p className="text-dim">Auriu = acțiunea. Violet = lumină. Restul negru și crem.</p>

      {/* cerc de progres */}
      <section className="card-glow p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-dim">Voturi pozitive</p>
        <div className="mt-3 grid place-items-center">
          <div
            className="grid size-40 place-items-center rounded-full"
            style={{ background: `conic-gradient(var(--gold) ${pct * 3.6}deg, #3a352d 0)` }}
          >
            <div className="grid size-32 place-items-center rounded-full bg-card">
              <span className="font-display text-4xl font-bold">{pct}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* grafic cu bara activa */}
      <section className="card-glow p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-dim">Pe hook-uri</p>
        <div className="mt-4 flex h-36 items-end gap-3">
          {BARS.map(([k, v], i) => (
            <div key={k} className="flex flex-1 flex-col items-center gap-2">
              <div className={`w-full rounded-lg ${i === 1 ? "bar-on" : "bar-off"}`} style={{ height: `${v}%` }} />
              <span className="font-mono text-xs text-dim">{k}</span>
            </div>
          ))}
        </div>
      </section>

      {/* hook-uri: doar puncte mici */}
      <section className="card-glow flex items-center gap-3 p-5">
        {[["A", "bg-hook-a"], ["B", "bg-hook-b"], ["C", "bg-hook-c"]].map(([k, c]) => (
          <span key={k} className={`${c} grid size-8 place-items-center rounded-full font-bold text-bg`}>{k}</span>
        ))}
        <span className="ml-2 text-sm text-dim">hook-uri, doar puncte</span>
      </section>

      <button className="btn-gold w-full">Votează</button>
      <p className="font-display text-center">ăâîșț ĂÂÎȘȚ — Noapte Albă</p>
    </main>
  );
}
