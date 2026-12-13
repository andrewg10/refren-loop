"use client";
import { useEffect, useRef, useState } from "react";

// Caption peste video (Andrei, 12 Dec seara): o singură replică, MAJUSCULE, Helvetica Neue Medium, alb cu contur subțire,
// fără casetă; apare o dată la ~0,1 s (pop) și rămâne. Fără efecte pe imagine, doar pe text.
// Ceasul = video.currentTime (nu timer), deci se resetează când video-ul face buclă.
// Video-ul e fratele din același card: îl găsim din DOM, ca ClipCard/WallClip să nu-și schimbe ref-urile.
export function KineticCaption({ text, className = "", band = "top-[70%] h-[12%]", minPx = 0 }: { text: string; className?: string; band?: string; minPx?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // textul stă, fără pop
    let raf = 0;
    const tick = () => {
      const v = box.current?.parentElement?.querySelector("video");
      setOn(reduce || (v ? v.currentTime : 0) >= 0.1); // React ignoră setarea cu aceeași valoare
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return (
    <div ref={box} className={`pointer-events-none absolute inset-x-0 z-10 flex items-end justify-center px-[8%] [container-type:size] ${band} ${className}`} aria-hidden>
      <p className={`kc text-center uppercase leading-[1.2] text-balance ${on ? "kc-on" : "kc-off"}`} style={{ fontSize: `max(${minPx}px, min(1em, ${100 / (3 * 1.2)}cqh))` }}>
        {text}
      </p>
    </div>
  );
}
