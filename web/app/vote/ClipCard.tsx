"use client";
import { useState } from "react";
import { API_BASE, USE_MOCK } from "@/lib/useRefrenState";
import { FORMAT_RO, type Clip, type RefrenState } from "@/lib/contract";
import { KineticCaption } from "@/components/KineticCaption";
import { usePhone } from "@/lib/phone";

// Cardul 9:16 = același raport ca un Reel/TikTok, ca publicul să judece clipul în forma finală.
export function ClipCard({ clip, state, active }: { clip: Clip; state: RefrenState; active: boolean }) {
  const ph = usePhone();
  const [videoOk, setVideoOk] = useState(true);
  const [muted, setMuted] = useState(true);
  // Pe mock nu există fișiere video => afișăm posterul tipografic.
  const showVideo = !USE_MOCK && clip.status === "ready" && videoOk;

  return (
    <article
      className="phone phone-bare flex h-full w-full flex-col overflow-hidden select-none"
      data-notch={ph.notch}
      aria-label={`Clip ${FORMAT_RO[clip.format]}: ${clip.moment_ro}`}
    >
      {showVideo && (
        <video
          key={clip.id}
          className="absolute inset-0 h-full w-full object-contain"
          src={`${API_BASE}${clip.video_url}`}
          autoPlay={active}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoOk(false)}
          // eroarea poate apărea înainte de hidratare, deci o verificăm și la montare
          ref={(el) => { if (el?.error) setVideoOk(false); }}
        />
      )}
      {/* Gradient doar sus, pentru antet; jos captionul are contur propriu */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-bg/75 to-transparent" />
      {showVideo && !state.captions && clip.format !== "festival" && <KineticCaption text={clip.moment_ro} beats={clip.beats_s} band="top-[66%] h-[12%]" className="text-[clamp(26px,8vw,34px)]" />}

      {/* pe telefon real (fără ramă) antetul stă sub bara de progres a paginii */}
      <header className="relative flex items-start gap-2 px-4 max-sm:!pt-[calc(env(safe-area-inset-top)+3.5rem)]" style={{ paddingTop: ph.headerPad }}>
        <p className="font-label text-xs uppercase tracking-widest">
          <span className="font-semibold text-ink">{FORMAT_RO[clip.format]}</span>
          <span className="mt-1 block text-[11px] text-dim">Text generat cu AI</span>
        </p>
        {showVideo && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setMuted((m) => !m)}
            className="-mt-2 ml-auto grid size-12 place-items-center rounded-full bg-bg/60 text-ink"
            aria-label={muted ? "Pornește sunetul" : "Oprește sunetul"}
          >
            <SoundIcon muted={muted} />
          </button>
        )}
      </header>

      {!showVideo && (
        <div className="relative flex flex-1 items-center px-6">
          <p className="font-display text-[clamp(1.6rem,7vw,2.25rem)] font-bold leading-tight text-balance">{noBreak(clip.moment_ro)}</p>
        </div>
      )}

    </article>
  );
}

// „ți-a”, „s-a” etc. nu se rup la cratimă (arată urât la titluri mari)
function noBreak(text: string) {
  return text.split(" ").map((w, i) => (
    <span key={i}>{i > 0 && " "}{w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}</span>
  ));
}

// Icon liniar alb (în loc de emoji): difuzor + unde sau ✕
function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {muted ? <path d="M17 9l5 5M22 9l-5 5" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
    </svg>
  );
}
