// Cerc de progres: arc în culoarea de accent pe o pistă închisă. SVG ca să se animeze lin (stroke-dashoffset).
// `size` = px fix; `fluid` = umple containerul (pentru proiectoare 720p și 1080p).
export function ProgressRing({ value, size = 320, fluid = false, children }: { value: number; size?: number; fluid?: boolean; children?: React.ReactNode }) {
  const S = 100, stroke = 7, r = (S - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className="relative grid place-items-center"
      style={fluid ? { width: "100%", aspectRatio: "1" } : { width: size, height: size }}
      role="img"
      aria-label={`${v}%`}
    >
      <svg viewBox={`0 0 ${S} ${S}`} className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx={S / 2} cy={S / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={S / 2} cy={S / 2} r={r} fill="none"
          stroke="var(--accent)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)}
          className="ring-arc"
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
