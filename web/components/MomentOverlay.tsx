"use client";
import type { CSSProperties } from "react";

// Textul AI (`moment_ro`) peste video când NU e ars în clip (`captions: false` în /api/state).
// Stă în banda de sus a clipului (13–29% din înălțime), deasupra filmării, exact unde l-ar fi ars worker-ul.
// Cuvintele apar unul câte unul: publicul vede „textul scris de Claude”, cu eticheta AI imediat sub el.
// Pe telefon/perete ruleaza o dată la montare (key = clip.id pe părinte); prefers-reduced-motion = apare direct.
export function MomentOverlay({
  text, size, labelSize, top = "12.5%", replayKey,
}: { text: string; size: string; labelSize: string; top?: string; replayKey?: string | number }) {
  const words = text.split(" ");
  // Texte lungi (>60 caractere) scad la 80% ca să nu acopere filmarea; cele reale au ~35–50.
  const fontSize = text.length > 60 ? `calc(${size} * 0.8)` : size;
  const step = Math.min(110, 1400 / Math.max(words.length, 1)); // texte lungi: tot ~1,4s în total
  return (
    <div key={replayKey} style={{ top }} className="pointer-events-none absolute inset-x-0 z-[1] flex flex-col items-center px-[7%] text-center">
      <p
        className="moment-text font-display font-bold leading-[1.12] text-balance text-ink"
        style={{ fontSize }}
      >
        {words.map((w, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span
              className={`moment-word inline-block ${w.includes("-") ? "whitespace-nowrap" : ""}`}
              style={{ animationDelay: `${i * step}ms` } as CSSProperties}
            >
              {w}
            </span>
          </span>
        ))}
      </p>
      <p
        className="moment-label mt-[0.6em] whitespace-nowrap rounded-full bg-bg/70 px-[0.8em] py-[0.25em] font-mono uppercase tracking-wider text-dim"
        style={{ fontSize: labelSize, animationDelay: `${words.length * step + 150}ms` }}
      >
        Text generat cu AI
      </p>
    </div>
  );
}
