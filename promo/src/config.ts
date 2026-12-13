// ─── RE-SKIN HERE ────────────────────────────────────────────────────────────
// Every text, colour, file and shot of the promo lives in this object.
// Paths are relative to promo/public (run `npm run setup` to copy the media in).
// Swap a shot 1:1 by changing its `src` / `from` (seconds into the source file).
import beats from "./beats.json";

export type Transition = "cut" | "whip" | "zoom" | "glitch" | "flash";
export type Shot = {
  src: string;
  from: number; // in-point, seconds
  x?: number; // horizontal crop focus 0–100 (16:9 → 9:16), default 50
  ramp?: [number, number]; // speed ramp: playback rate at shot start → end
  in?: Transition;
  placeholder?: string; // if set: no real footage yet, renders a marked slate
};

export const config = {
  landscape: false, // true → 1920x1080 (or pass --props='{"landscape":true}')
  fps: 30,
  seconds: 30,

  colors: {
    bg: "#000000",
    ink: "#ffffff",
    accent: "#ff4d6d", // REFREN coral (web/app/globals.css --accent)
    teal: "#0b6a73", // grade: shadows
    orange: "#ff7a3d", // grade: highlights / light leaks
  },
  font: { family: "TikTok Sans", file: "fonts/TikTokSans.ttf" },
  logo: null as string | null, // e.g. "logo.png"; null → typographic wordmark

  music: {
    src: "music/aici.mp3", // official Global Records track
    audioStartSec: beats.audioStartSec, // song second that maps to promo 0:00
    startAt: 2.265, // music enters here (cold open is silent + impact)
    volume: 0.9,
  },
  beats: beats.beats as number[], // from scripts/beats.py (librosa)
  bpm: beats.bpm,

  sfx: {
    impact: "sfx/impact.wav", // placeholder, synthesized by setup.sh
    whoosh: "sfx/whoosh.wav",
    riser: "sfx/riser.wav",
  },

  text: {
    coldOpenWord: "REFRENUL",
    buildFragments: ["UN REFREN", "12 CLIPURI", "O SALĂ", "UN VOT"],
    name: "REFREN LOOP",
    date: "13.12.2026", // DE CONFIRMAT
    event: "HACKSTAGE",
    features: ["GĂSEȘTE REFRENUL", "TAIE CLIPURI 9:16", "SALA VOTEAZĂ LIVE", "AI-UL ÎNVAȚĂ"],
    productLabel: "GENERAT LIVE · VOTAT DE SALĂ",
    tagline: "Sala decide ce clip merită postat.",
    cta: "SCANEAZĂ · VOTEAZĂ",
    credit: "Ventira Studio",
  },

  // ── shots (official "Aici" video, 1280x720) ──
  build: [
    // 2-beat cuts
    { src: "footage/aici.mp4", from: 9, x: 45, in: "glitch" },
    { src: "footage/aici.mp4", from: 33, in: "zoom", ramp: [2, 0.8] },
    { src: "footage/aici.mp4", from: 37.5, x: 40, in: "whip" },
    // 1-beat cuts
    { src: "footage/aici.mp4", from: 41, x: 62, in: "whip", ramp: [1.8, 0.7] },
    { src: "footage/aici.mp4", from: 65, in: "flash" },
    { src: "footage/aici.mp4", from: 69, x: 45, in: "whip" },
    { src: "footage/aici.mp4", from: 77, x: 40, in: "zoom", ramp: [2.2, 0.9] },
    { src: "footage/aici.mp4", from: 89, x: 40, in: "flash" },
    // half-beat cuts
    { src: "footage/aici.mp4", from: 97, in: "flash" },
    { src: "footage/aici.mp4", from: 101, x: 40, in: "cut" },
    { src: "footage/aici.mp4", from: 121, x: 45, in: "flash" },
    { src: "footage/aici.mp4", from: 157, in: "cut" },
    { src: "footage/aici.mp4", from: 165, x: 45, in: "flash" },
    { src: "footage/aici.mp4", from: 185, in: "glitch" },
  ] as Shot[],

  drop: [
    { src: "footage/aici.mp4", from: 53, in: "flash" }, // the drop: beach crowd
    { src: "footage/aici.mp4", from: 61, in: "cut" },
    { src: "footage/aici.mp4", from: 81, in: "whip" },
    { src: "footage/aici.mp4", from: 153, in: "cut" },
    { src: "footage/aici.mp4", from: 161, x: 40, in: "glitch" },
    { src: "footage/aici.mp4", from: 125, x: 55, in: "cut" },
    { src: "footage/aici.mp4", from: 49, x: 45, in: "zoom" },
    { src: "footage/aici.mp4", from: 93, in: "cut" },
    { src: "footage/aici.mp4", from: 98, in: "flash" },
    { src: "footage/aici.mp4", from: 154.5, in: "whip" },
    { src: "footage/aici.mp4", from: 186, in: "cut" },
    { src: "footage/aici.mp4", from: 62.5, in: "glitch" },
  ] as Shot[],

  hero: { src: "footage/aici.mp4", from: 52, ramp: [0.5, 0.5], in: "zoom" } as Shot,
  product: { src: "clips/aici_b1_2.mp4", from: 3, in: "zoom" } as Shot, // a REFREN-generated reel
};

export type Config = typeof config;
