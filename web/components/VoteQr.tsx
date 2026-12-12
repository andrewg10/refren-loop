"use client";
import { useMemo } from "react";
import { encode } from "uqr";

// Cod QR spre pagina de vot. Module închise pe crem: contrastul clasic e singurul pe care
// îl citesc toate camerele de telefon (QR-ul inversat, alb pe negru, eșuează pe unele).
// E singura suprafață cremă de pe perete: funcțională, nu decor.
export function VoteQr({ url, label = "Scanează și votează", compact = false }: { url: string; label?: string; compact?: boolean }) {
  const { size, path } = useMemo(() => {
    const qr = encode(url, { ecc: "M", border: 2 });
    let d = "";
    qr.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return { size: qr.size, path: d };
  }, [url]);

  return (
    <figure className="flex w-full flex-col items-center gap-4">
      <div className="w-full rounded-[var(--radius-card)] p-[6%]" style={{ background: "var(--ink)", boxShadow: "0 0 50px -12px color-mix(in srgb, var(--glow) 60%, transparent)" }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="block h-auto w-full" shapeRendering="crispEdges" role="img" aria-label={`Cod QR: ${url}`}>
          <path d={path} fill="var(--bg)" />
        </svg>
      </div>
      <figcaption className="text-center">
        <p className="text-[28px] font-semibold text-ink">{label}</p>
        <p className={`mt-1 break-all font-mono text-[28px] leading-tight text-dim ${compact ? "max-[1500px]:hidden" : ""}`}>{url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
      </figcaption>
    </figure>
  );
}
