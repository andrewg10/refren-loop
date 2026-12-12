"use client";
import { useCallback, useState } from "react";
import { API_BASE, USE_MOCK } from "@/lib/useRefrenState";
import { FORMAT_RO, hookToken, type Clip, type RefrenState } from "@/lib/contract";
import { noBreak } from "@/lib/text";
import { KineticCaption } from "./KineticCaption";
import { usePhone } from "@/lib/phone";

// Telefon 9:16 pentru proiector: video mut în buclă (sau poster tipografic), voturile mari sub telefon.
export function WallClip({ clip, state, share, lead }: { clip: Clip; state: RefrenState; share: number; lead: boolean }) {
  const tok = hookToken(state, clip.hook_id);
  const ph = usePhone();
  const [videoOk, setVideoOk] = useState(true);
  const ready = clip.status === "ready";
  const showVideo = !USE_MOCK && ready && videoOk;
  // ref stabil: un callback nou la fiecare poll (1s) ar fi rechemat cu null + element la fiecare randare
  const videoRef = useCallback((el: HTMLVideoElement | null) => { if (el?.error) setVideoOk(false); }, []);

  return (
    // Coloană: telefonul (doar clipul) sus, voturile mari dedesubt, ca să se citească din sală
    <div className="flex h-full min-w-0 flex-col items-center gap-[1.5vh]">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <article
          className={`phone flex h-full flex-col overflow-hidden ${lead ? "card-lead" : ""}`}
          data-notch={ph.notch}
          style={{ aspectRatio: `${ph.w} / ${ph.h}`, height: `${ph.scale * 100}%` }}
          aria-label={`${FORMAT_RO[clip.format]}: ${clip.moment_ro}, ${clip.votes} voturi`}
        >
          {showVideo && (
            <video
              className="absolute inset-0 h-full w-full object-contain"
              src={`${API_BASE}${clip.video_url}`}
              autoPlay muted loop playsInline preload="auto"
              onError={() => setVideoOk(false)}
              ref={videoRef}
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-bg/75 to-transparent" />
          {/* sub imaginea din clip (cadrul 16:9 stă între 34% și 66%), nu peste fețe */}
          {showVideo && !state.captions && clip.format !== "festival" && <KineticCaption text={clip.moment_ro} beats={clip.beats_s} band="top-[67%] h-[29%]" minPx={16} className="text-[clamp(16px,min(1.7vw,3.3vh),36px)]" />}

          <header className="relative px-5" style={{ paddingTop: ph.headerPad }}>
            <p className="font-label text-[length:var(--t)] font-semibold uppercase leading-tight tracking-wider text-ink">{tok.letter} · {FORMAT_RO[clip.format]}</p>
            {ready && <p className="mt-1 font-label text-[length:calc(var(--t)*.72)] uppercase tracking-wider text-dim">Text generat cu AI</p>}
          </header>

          {!showVideo && (
            <div className="relative flex flex-1 items-center px-6">
              {ready ? (
                <p className="font-display text-[clamp(28px,2.2vw,44px)] font-bold leading-tight text-balance">{noBreak(clip.moment_ro)}</p>
              ) : (
                <p className="breathe font-label text-[length:var(--t)] uppercase tracking-wider text-dim">
                  {clip.status === "failed" ? "Nu a ieșit" : clip.status === "rendering" ? "Se randează…" : "În coadă"}
                </p>
              )}
            </div>
          )}

        </article>
      </div>

      <footer className={`w-full shrink-0 ${ready ? "" : "invisible"}`}>
        <div className="flex items-baseline justify-between gap-3">
          {/* key = voturi => animația „bump” rulează la fiecare vot nou */}
          <p className={lead ? "text-accent" : "text-ink"}>
            <span key={clip.votes} className="bump font-display text-[clamp(48px,4vw,80px)] font-extrabold leading-none">{clip.votes}</span>
            <span className="ml-4 font-label text-[length:var(--t)] uppercase tracking-wider">{lead ? "lider" : clip.votes === 1 ? "vot" : "voturi"}</span>
          </p>
          <span className="font-label text-[length:var(--t)] text-dim">{share}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bar-off">
          <div className={`bar-grow h-full rounded-full ${lead ? "bar-on" : "bg-ink"}`} style={{ width: `${share}%` }} />
        </div>
      </footer>
    </div>
  );
}
