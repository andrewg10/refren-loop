// ─── RE-SKIN HERE ────────────────────────────────────────────────────────────
// Every text, colour, number, icon, image path, 3D intensity and transition style
// of the promo is in this one object. Image/video paths are relative to video/public.
export type IconName = "wave" | "heart" | "scissors" | "loop" | "chat" | "calendar" | "bell" | "chart" | "shield" | "bolt";
export type TransitionStyle = "zoom" | "slide";

export const config = {
  size: "portrait" as "portrait" | "landscape", // portrait = 1080x1920, landscape = 1920x1080
  fps: 30,
  bpm: 120, // scene changes sit on this grid (0.5 s per beat)
  depth: 0.5, // 3D intensity 0–1 (0 = flat, 0.5 = ±18° orbit, 1 = double)
  transition: "zoom" as TransitionStyle, // default scene transition; "slide" = gentle slide + fade

  brand: {
    name: "REFREN Loop",
    logo: null as string | null, // MISSING: no logo file in the repo → wordmark. Put e.g. "logo.png" here.
    credit: "Ventira Studio",
  },
  colors: { bg: "#000000", card: "#0e0e0e", line: "#2a2a2a", ink: "#ffffff", dim: "#a3a3a3", accent: "#ff4d6d" }, // web/app/globals.css

  // scene boundaries in seconds (all on the beat grid)
  // With music: the drop lands at 3.0 (reveal) and every later change sits on a beat of the track (143.5 BPM).
  scenes: { hook: [0, 3], reveal: [3, 7.92], feature1: [7.92, 14.1], feature2: [14.1, 19.86], proof: [19.86, 23.97], end: [23.97, 30] },

  hook: { // the homepage headline + sub line
    label: "VENTIRA STUDIO · HACKSTAGE 2026",
    lines: ["O melodie intră.", "Clipurile ies.", "Sala votează."], highlight: "votează.",
    sub: "AI-ul găsește refrenele, face douăsprezece clipuri și învață din voturile publicului, în direct.",
  },

  // recreated product UI (/vote phone, /wall cards, /results lesson card)
  ui: {
    reel: "ui/reel.mp4", // a REFREN-generated reel (npm run setup copies it)
    handle: "@refrenloop",
    meta: "POV · text generat cu AI",
    sound: "♪ Aici",
    tabs: ["Urmăriți", "Pentru tine"],
    yes: "Aș posta",
    no: "Nu aș posta",
    votesLabel: "voturi în sală",
    votesStart: 127, // illustrative demo number
    taps: [9.99, 10.83, 11.64], // vote taps, on beats
    // wall cards: demo numbers, illustrative
    wall: [
      { img: "ui/clip2.jpg", label: "Hook B · Versuri", votes: 23, share: 29, lead: false },
      { img: "ui/clip1.jpg", label: "Hook A · POV", votes: 41, share: 52, lead: true },
      { img: "ui/clip3.jpg", label: "Hook C · Fan edit", votes: 15, share: 19, lead: false },
    ],
    lessonLabel: "CE AM ÎNVĂȚAT · TEXT AI",
    lesson: "Sala a ales POV-ul pe refrenul A. Batch 2 merge pe formatul câștigător.", // illustrative
    batch2: "Batch 2 · 3 clipuri noi",
  },

  // floating glass cards around the phone: icon + small label + value
  floats: [
    { icon: "wave" as IconName, k: "HOOK A", v: "0:42 – 0:57" },
    { icon: "bell" as IconName, k: "CLIP NOU", v: "Gata de vot" },
    { icon: "heart" as IconName, k: "VOT", v: "+1 Aș posta" },
  ],
  leadBadge: "LIDER",

  // one icon + one label on screen at a time (seconds)
  features: [
    { icon: "wave" as IconName, label: "Găsește refrenul", at: 5.5, until: 7.75 },
    { icon: "heart" as IconName, label: "Sala votează live", at: 9, until: 13.5 },
    { icon: "scissors" as IconName, label: "12 clipuri verticale", at: 14.5, until: 17 },
    { icon: "loop" as IconName, label: "Învață din voturi", at: 17.5, until: 19.75 },
  ],

  proof: {
    value: 12, label: "clipuri verticale", sub: "dintr-un singur videoclip oficial", ring: 100, top: "ÎN MINUTE, NU ÎN ZILE",
    stats: [{ n: "1", l: "videoclip" }, { n: "3", l: "refrene" }, { n: "5", l: "formate" }],
  },

  end: { cta: "Scanează și votează.", meta: "Hackstage · 13.12.2026" },

  // audio: paths relative to video/public. null = no track.
  audio: {
    music: "audio/aici.mp3" as string | null, // official track (npm run setup copies it)
    musicStartSec: 76.459, // song second at promo 0:00 → the drop (79.46 s) hits at 3.0
    musicVolume: 0.6,
    voiceover: null as string | null,
  },
  // sound effects (synthesized by setup.sh into public/sfx; swap the files 1:1). t in seconds.
  sfx: [
    { t: 2.8, file: "sfx/whoosh.wav", volume: 0.5 }, // hook → reveal
    { t: 6.25, file: "sfx/shine.wav", volume: 0.4 }, // light sweep on the phone
    { t: 6.1, file: "sfx/pop.wav", volume: 0.5 }, // icon 1
    { t: 7.75, file: "sfx/whoosh.wav", volume: 0.45 }, // zoom into the vote
    { t: 9.6, file: "sfx/pop.wav", volume: 0.5 }, // icon 2
    { t: 9.99, file: "sfx/tap.wav", volume: 0.7 },
    { t: 10.83, file: "sfx/tap.wav", volume: 0.7 },
    { t: 11.64, file: "sfx/tap.wav", volume: 0.7 },
    { t: 13.9, file: "sfx/whoosh.wav", volume: 0.45 }, // → wall
    { t: 15.1, file: "sfx/pop.wav", volume: 0.5 }, // icon 3
    { t: 18.1, file: "sfx/pop.wav", volume: 0.5 }, // icon 4
    { t: 19.66, file: "sfx/whoosh.wav", volume: 0.45 }, // → proof
    { t: 21.9, file: "sfx/pop.wav", volume: 0.6 }, // count-up lands
    { t: 23.7, file: "sfx/shine.wav", volume: 0.45 }, // light-sweep wipe
    { t: 24.1, file: "sfx/impact.wav", volume: 0.7 }, // logo
  ],
  // voiceover script (seconds → line), for recording; not rendered
  vo: [
    { t: 0.3, text: "O melodie intră. Clipurile ies. Sala votează." },
    { t: 3.5, text: "REFREN Loop pornește de la videoclipul oficial și găsește singur refrenele." },
    { t: 8.5, text: "Publicul votează de pe telefon: l-ai posta sau nu?" },
    { t: 14.5, text: "Douăsprezece clipuri verticale, testate live pe oameni reali." },
    { t: 17.5, text: "Sistemul învață din voturi și face imediat un batch mai bun." },
    { t: 20.5, text: "Un videoclip. Douăsprezece clipuri. În minute, nu în zile." },
    { t: 24.5, text: "REFREN Loop. Scanează și votează." },
  ],
};
