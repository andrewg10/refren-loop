"use client";
import { useEffect, useState } from "react";

export interface ClipMedia { peaks: number[]; frames: string[] }
const EMPTY: ClipMedia = { peaks: [], frames: [] };
const BUCKETS = 240;
const FRAMES = 14;

/** Forma de undă reală (WebAudio) și un filmstrip (cadre desenate pe canvas) pentru un clip.
    Totul în browser, din același fișier pe care îl redă monitorul; dacă ceva eșuează, pistele rămân simple. */
export function useClipMedia(src: string | null): ClipMedia {
  const [got, setGot] = useState<{ src: string; media: ClipMedia } | null>(null);

  useEffect(() => {
    if (!src) return;
    let dead = false;
    const put = (p: Partial<ClipMedia>) => { if (!dead) setGot((g) => ({ src, media: { ...(g?.src === src ? g.media : EMPTY), ...p } })); };

    (async () => {
      try {
        const buf = await (await fetch(src)).arrayBuffer();
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const audio = await ctx.decodeAudioData(buf);
        void ctx.close();
        const ch = audio.getChannelData(0);
        const step = Math.max(1, Math.floor(ch.length / BUCKETS));
        const peaks: number[] = [];
        for (let i = 0; i < BUCKETS; i++) {
          let m = 0;
          for (let j = i * step; j < Math.min(ch.length, (i + 1) * step); j += 16) m = Math.max(m, Math.abs(ch[j]));
          peaks.push(m);
        }
        const top = Math.max(0.01, ...peaks);
        put({ peaks: peaks.map((p) => p / top) });
      } catch { /* fără audio decodabil: rămân doar bătăile */ }
    })();

    (async () => {
      try {
        const v = document.createElement("video");
        v.muted = true; v.preload = "auto"; v.playsInline = true; v.src = src;
        await new Promise<void>((ok, bad) => { v.onloadeddata = () => ok(); v.onerror = () => bad(new Error("video")); });
        const c = document.createElement("canvas");
        c.width = 54; c.height = 96;
        const g = c.getContext("2d");
        if (!g) return;
        const frames: string[] = [];
        for (let i = 0; i < FRAMES && !dead; i++) {
          v.currentTime = ((i + 0.5) / FRAMES) * v.duration;
          await new Promise<void>((ok) => { v.onseeked = () => ok(); });
          g.drawImage(v, 0, 0, c.width, c.height);
          frames.push(c.toDataURL("image/jpeg", 0.6));
        }
        put({ frames });
      } catch { /* fără cadre: pista V1 rămâne colorată */ }
    })();

    return () => { dead = true; };
  }, [src]);

  return got && got.src === src ? got.media : EMPTY;
}
