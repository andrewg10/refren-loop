"use client";
import { useCallback, useState } from "react";
import { API_BASE, USE_MOCK } from "@/lib/useRefrenState";
import { FORMAT_RO, hookToken, type Clip, type RefrenState } from "@/lib/contract";
import { noBreak } from "@/lib/text";
import { HookDot } from "./HookDot";
import { KineticCaption } from "./KineticCaption";
import { usePhone } from "@/lib/phone";

// Card 9:16 pentru proiector: video mut în buclă (sau poster tipografic), voturile mari jos.
export function WallClip({ clip, state, share, lead }: { clip: Clip; state: RefrenState; share: number; lead: boolean }) {
  const tok = hookToken(state, clip.hook_id);
  const ph = usePhone();
  const [videoOk, setVideoOk] = useState(true);
  const ready = clip.status === "ready";
  const showVideo = !USE_MOCK && ready && videoOk;
  // ref stabil: un callback nou la fiecare poll (1s) ar fi rechemat cu null + element la fiecare randare
  const videoRef = useCallback((el: HTMLVideoElement | null) => { if (el?.error) setVideoOk(false); }, []);

  return (
    <article
      className={`phone flex h-full flex-col overflow-hidden ${lead ? "card-lead" : ""}`}
      data-notch={ph.notch}
      style={{ aspectRatio: `${ph.w} / ${ph.h}`, height: `${ph.scale * 100}%` }}
      aria-label={`${FORMAT_RO[clip.format]}: ${clip.moment_ro}, ${clip.votes} voturi`}
    >
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 60% at 50% 0%, color-mix(in srgb, var(--glow) 18%, transparent), transparent 60%)" }} />
      {showVideo && (
        <video
          className="absolute inset-0 h-full w-full object-contain"
          src={`${API_BASE}${clip.video_url}`}
          autoPlay muted loop playsInline preload="auto"
          onError={() => setVideoOk(false)}
          ref={videoRef}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/70 via-transparent to-bg/95" />
      {showVideo && !state.captions && clip.format !== "festival" && <KineticCaption text={clip.moment_ro} beats={clip.beats_s} band="top-[43%] h-[19%]" minPx={28} className="text-[clamp(28px,2.4vw,48px)]" />}

      <header className="relative flex items-center gap-3 px-5 pb-5" style={{ paddingTop: ph.headerPad }}>
        <HookDot letter={tok.letter} color={tok.color} size={40} />
        <span className="font-mono text-[28px] uppercase tracking-wider text-ink">{FORMAT_RO[clip.format]}</span>
      </header>

      {!showVideo && (
        <div className="relative flex flex-1 items-center px-6">
          {ready ? (
            <p className="font-display text-[clamp(28px,2.2vw,44px)] leading-tight text-balance">{noBreak(clip.moment_ro)}</p>
          ) : (
            <p className="breathe font-mono text-[28px] uppercase tracking-wider text-dim">
              {clip.status === "failed" ? "Nu a ieșit" : clip.status === "rendering" ? "Se randează…" : "În coadă"}
            </p>
          )}
        </div>
      )}

      <footer className="relative mt-auto p-5">
        {ready && <p className="mb-3 font-mono text-[20px] uppercase tracking-wider text-dim">Text generat cu AI</p>}
        {ready && (
          <>
            <div className="flex items-baseline justify-between gap-3">
              {/* key = voturi => animația „bump” rulează la fiecare vot nou */}
              <span key={clip.votes} className="bump font-display text-[clamp(44px,3.6vw,72px)] font-bold leading-none">{clip.votes}</span>
              <span className="font-mono text-[28px] text-dim">{share}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bar-off">
              <div className={`bar-grow h-full rounded-full ${lead ? "bar-on" : "bg-dim/60"}`} style={{ width: `${share}%` }} />
            </div>
          </>
        )}
      </footer>
    </article>
  );
}
