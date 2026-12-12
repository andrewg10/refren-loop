"use client";
import { useState } from "react";
import { API_BASE, USE_MOCK } from "@/lib/useRefrenState";
import { FORMAT_RO, fmtTime, hookToken, type Clip, type RefrenState } from "@/lib/contract";
import { KineticCaption } from "@/components/KineticCaption";
import { usePhone } from "@/lib/phone";

// Cardul 9:16 = același raport ca un Reel/TikTok, ca publicul să judece clipul în forma finală.
export function ClipCard({ clip, state, active }: { clip: Clip; state: RefrenState; active: boolean }) {
  const ph = usePhone();
  const hook = state.hooks.find((h) => h.id === clip.hook_id);
  const tok = hookToken(state, clip.hook_id);
  const [videoOk, setVideoOk] = useState(true);
  const [muted, setMuted] = useState(true);
  // Pe mock nu există fișiere video => afișăm posterul tipografic.
  const showVideo = !USE_MOCK && clip.status === "ready" && videoOk;

  return (
    <article
      className="phone flex h-full w-full flex-col overflow-hidden select-none"
      data-notch={ph.notch}
      style={{ boxShadow: "0 0 0 1px color-mix(in srgb, var(--glow) 30%, transparent), 0 24px 60px -20px color-mix(in srgb, var(--glow) 55%, transparent)" }}
      aria-label={`Clip ${FORMAT_RO[clip.format]}: ${clip.moment_ro}`}
    >
      {/* Fundal: video-ul real sau un „poster” tipografic dacă video-ul nu e încă disponibil */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 70% at 50% 0%, color-mix(in srgb, var(--glow) 22%, transparent), transparent 60%), radial-gradient(90% 60% at 50% 110%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 70%)" }} />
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
      {/* Gradient jos/sus ca textul să rămână lizibil peste orice video */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/80 via-transparent to-bg/90" />
      {showVideo && !state.captions && clip.format !== "festival" && <KineticCaption text={clip.moment_ro} beats={clip.beats_s} band="top-[55%] h-[15%]" className="text-[clamp(26px,8vw,34px)]" />}

      <header className="relative flex items-center gap-2 px-4 pb-4" style={{ paddingTop: ph.headerPad }}>
        <span className="grid size-7 place-items-center rounded-full text-sm font-bold text-bg" style={{ background: tok.color }}>
          {tok.letter}
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-ink">{FORMAT_RO[clip.format]}</span>
        {hook && (
          <span className="font-mono text-xs text-dim">{fmtTime(hook.start_s)}–{fmtTime(hook.end_s)}</span>
        )}
        {showVideo && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setMuted((m) => !m)}
            className="ml-auto grid size-12 place-items-center rounded-full bg-bg/60 text-ink"
            aria-label={muted ? "Pornește sunetul" : "Oprește sunetul"}
          >
            <SoundIcon muted={muted} />
          </button>
        )}
      </header>

      {!showVideo && (
        <div className="relative flex flex-1 items-center px-6">
          <p className="font-display text-[clamp(1.6rem,7vw,2.25rem)] leading-tight text-balance">{noBreak(clip.moment_ro)}</p>
        </div>
      )}

      <footer className="relative mt-auto p-5">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-dim">Text generat cu AI</p>
        {hook && <p className="mt-2 text-sm text-dim">{hook.reason_ro}</p>}
        <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-dim">
          {state.song.title} · {state.song.artist}
        </p>
      </footer>
    </article>
  );
}

// „ți-a”, „s-a” etc. nu se rup la cratimă (arată urât la titluri mari)
function noBreak(text: string) {
  return text.split(" ").map((w, i) => (
    <span key={i}>{i > 0 && " "}{w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}</span>
  ));
}

// Icon liniar crem (în loc de emoji): difuzor + unde sau ✕
function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {muted ? <path d="M17 9l5 5M22 9l-5 5" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
    </svg>
  );
}
