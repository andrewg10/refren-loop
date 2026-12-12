"use client";
import { useEffect, useMemo, useState } from "react";
import { encode } from "uqr";

// Cod QR spre pagina de vot. Module negre pe alb: contrastul clasic e singurul pe care
// îl citesc toate camerele de telefon (QR-ul inversat, alb pe negru, eșuează pe unele).
// E singura suprafață albă de pe perete: funcțională, nu decor.
export function VoteQr({ url: stateUrl, label = "Scanează și votează", compact = false }: { url: string; label?: string; compact?: boolean }) {
  const url = useVoteUrl(stateUrl);
  const { size, path } = useMemo(() => {
    const qr = encode(url, { ecc: "M", border: 2 });
    let d = "";
    qr.data.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return { size: qr.size, path: d };
  }, [url]);

  return (
    <figure className="flex w-full flex-col items-center gap-4">
      <div className="w-full rounded-[var(--radius-card)] p-[6%]" style={{ background: "var(--ink)" }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="block h-auto w-full" shapeRendering="crispEdges" role="img" aria-label={`Cod QR: ${url}`}>
          <path d={path} fill="var(--bg)" />
        </svg>
      </div>
      <figcaption className="text-center">
        <p className="font-display text-[clamp(28px,2.2vw,44px)] font-extrabold leading-tight text-ink">{label}</p>
        <p className={`mt-1 whitespace-nowrap font-label text-[clamp(14px,min(1.46vw,2.6vh),28px)] leading-tight text-dim ${compact ? "max-[1500px]:hidden" : ""}`}>{url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
      </figcaption>
    </figure>
  );
}

// Dacă worker-ul încă nu a pus un link real (mock: „example.invalid”), QR-ul duce la /vote
// pe același server care afișează peretele. Deschide peretele pe IP-ul din rețea
// (ex. 192.168.x.x:3000/wall), nu pe localhost, ca telefoanele să poată intra.
function useVoteUrl(stateUrl: string) {
  const placeholder = !stateUrl || /\.invalid(\/|$|:)/.test(stateUrl);
  const [local, setLocal] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- adresa paginii există doar în browser
    if (placeholder) setLocal(`${window.location.origin}/vote`);
  }, [placeholder]);
  return placeholder ? local ?? "/vote" : stateUrl;
}
