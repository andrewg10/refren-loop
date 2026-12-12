"use client";
import { useEffect, useRef, useState } from "react";

// Caption TikTok peste video: moment_ro apare cuvânt cu cuvânt pe bătăile din clip (beats_s, contract).
// Ceasul = video.currentTime (nu timer), deci rămâne sincron și se resetează când video-ul face buclă.
// Video-ul e fratele din același card: îl găsim din DOM, ca ClipCard/WallClip să nu-și schimbe ref-urile.
export function KineticCaption({ text, beats, className = "", band = "top-[70%] h-[12%]", minPx = 0 }: { text: string; beats?: number[]; className?: string; band?: string; minPx?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const words = text.split(/\s+/).filter(Boolean);
  const key = keyword(words);
  const b = beats ?? [];
  const stride = words.length < 6 && b.length >= words.length * 2 ? 2 : 1; // texte scurte: pe fiecare a doua bătaie
  const at = (i: number) => b[i * stride] ?? i * 0.35;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // tot textul, fără pop
    let raf = 0;
    const tick = () => {
      const v = box.current?.parentElement?.querySelector("video");
      const t = v ? v.currentTime : 0;
      let n = reduce ? words.length : 0;
      while (n < words.length && at(n) <= t) n++;
      setShown(n); // React ignoră setarea cu aceeași valoare
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, b.join(",")]);

  return (
    // Jos (Andrei): implicit banda 70–82%, imediat sub video și deasupra footer-ului cardului; fontul scade cu banda (cqh).
    <div ref={box} className={`pointer-events-none absolute inset-x-0 z-10 flex items-center justify-center px-[8%] [container-type:size] ${band} ${className}`} aria-hidden>
      <p className="kc text-center font-sans font-extrabold leading-[1.15] text-balance" style={{ fontSize: `max(${minPx}px, min(1em, ${100 / (3 * 1.15)}cqh))` }}>
        {words.map((w, i) => (
          <span key={i} className={i < shown ? "kc-on" : "kc-off"}>
            {i > 0 && " "}
            <span className={i === key ? "kc-key" : undefined}>{w}</span>
          </span>
        ))}
      </p>
    </div>
  );
}

// Cuvântul evidențiat = cel mai lung (fără „POV:”); shortcut: euristică, dacă vrem ales de Claude => keyword_ro în contract.
function keyword(words: string[]) {
  let best = -1, len = 0;
  words.forEach((w, i) => {
    const l = w.replace(/[^\p{L}]/gu, "").length;
    if (!/^pov:?$/i.test(w) && l > len) { best = i; len = l; }
  });
  return best;
}
