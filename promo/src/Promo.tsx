import React from "react";
import {
  AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { config as C, Shot, Transition } from "./config";

const F = C.fps;
const B = (i: number) => C.beats[i];
const T = (s: number) => Math.round(s * F);
const mid = (i: number) => (B(i) + B(i + 1)) / 2;
const out = Easing.out(Easing.cubic);

// ─── edit decision list (all cuts sit on the beat grid) ──────────────────────
type Seg = { shot: Shot; start: number; end: number; part: "build" | "drop" };
const segs = (times: number[], shots: Shot[], part: Seg["part"]): Seg[] =>
  shots.map((shot, i) => ({ shot, start: T(times[i]), end: T(times[i + 1]), part }));

// build: 2 beats → 1 beat → half beat; drop: every 2 beats, punch on every beat
export const BUILD_CUTS = [B(5), B(7), B(9), B(11), B(12), B(13), B(14), B(15), B(16), mid(16), B(17), mid(17), B(18), mid(18), B(19)];
export const DROP_CUTS = Array.from({ length: 13 }, (_, i) => B(19 + 2 * i));
const EDL: Seg[] = [...segs(BUILD_CUTS, C.build, "build"), ...segs(DROP_CUTS, C.drop, "drop")];
const HERO = [T(B(43)), T(B(51))];
const PRODUCT = [T(B(51)), T(B(58))];
const END = T(B(58));
const DROP = T(B(19));
console.assert(EDL.length === 26 && EDL.every((s) => s.end > s.start), "EDL shape");

// ─── type ────────────────────────────────────────────────────────────────────
const useU = () => { const { width, height } = useVideoConfig(); return { u: Math.min(width, height) / 1080, width, height }; };
const fit = (text: string, width: number, max: number) => Math.min(max, (width * 0.9) / (text.length * 0.56));
const type = (size: number, color = C.colors.ink): React.CSSProperties => ({
  fontFamily: C.font.family, fontWeight: 900, fontStretch: "75%", fontSize: size, color,
  letterSpacing: "-0.035em", lineHeight: 0.86, textTransform: "uppercase", whiteSpace: "nowrap",
});
// slam: no fade, lands with an overshooting spring
const useSlam = (at: number, from = 2.4) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f - at, fps: F, config: { damping: 11, stiffness: 260, mass: 0.6 } });
  return { visible: f >= at, scale: interpolate(s, [0, 1], [from, 1]) };
};
const Slam: React.FC<{ at: number; style: React.CSSProperties; children: React.ReactNode; from?: number }> = ({ at, style, children, from }) => {
  const { visible, scale } = useSlam(at, from);
  return visible ? <div style={{ ...style, transform: `${style.transform ?? ""} scale(${scale})` }}>{children}</div> : null;
};

const Wordmark: React.FC<{ size: number }> = ({ size }) => {
  if (C.logo) return <Img src={staticFile(C.logo)} style={{ height: size * 1.6 }} />;
  const [a, ...b] = C.text.name.split(" ");
  return <div style={type(size)}>{a}<span style={{ color: C.colors.accent }}> {b.join(" ")}</span></div>;
};

// ─── footage ─────────────────────────────────────────────────────────────────
const RgbFilter: React.FC<{ d: number }> = ({ d }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="rgb" x="-5%" y="0" width="110%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
      <feOffset in="r" dx={d} result="r2" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
      <feOffset in="b" dx={-d} result="b2" />
      <feBlend in="r2" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b2" mode="screen" />
    </filter>
  </svg>
);

// time-remapped clip: speed ramp from ramp[0] to ramp[1] over `dur` frames
const Clip: React.FC<{ shot: Shot; dur: number; style?: React.CSSProperties }> = ({ shot, dur, style }) => {
  const f = useCurrentFrame();
  const [r0, r1] = shot.ramp ?? [1, 1];
  const src = Math.round(r0 * f + ((r1 - r0) * f * f) / (2 * Math.max(dur, 1)));
  if (shot.placeholder) return <Placeholder label={shot.placeholder} />;
  return (
    <Freeze frame={src}>
      <OffthreadVideo muted src={staticFile(shot.src)} trimBefore={Math.round(shot.from * F)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${shot.x ?? 50}% 50%`, ...style }} />
    </Freeze>
  );
};
const Placeholder: React.FC<{ label: string }> = ({ label }) => {
  const { u } = useU();
  return <AbsoluteFill style={{ background: "repeating-linear-gradient(45deg,#222 0 40px,#2c2c2c 40px 80px)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ ...type(54 * u, C.colors.accent), whiteSpace: "normal", textAlign: "center", padding: 40 }}>PLACEHOLDER<br />{label}</div>
  </AbsoluteFill>;
};

const GRADE = "contrast(1.22) saturate(1.4) brightness(0.93)";
const ShotSeg: React.FC<{ seg: Seg; next?: Transition }> = ({ seg, next }) => {
  const f = useCurrentFrame();
  const d = seg.end - seg.start;
  const p = Math.min(f / 5, 1), ip = 1 - out(p);
  const q = Math.max(0, (f - (d - 3)) / 3); // outgoing tail 0→1
  let tx = 0, scale = 1, blur = 0, rgb = 0, flash = 0, hue = 0, sat = 1;
  switch (seg.shot.in) {
    case "whip": tx += ip * 38; blur += ip * 36; break;
    case "zoom": scale *= 1 + ip * 0.6; blur += ip * 18; break;
    case "glitch": rgb += ip * 42; if (f < 5) { tx += (random(`gx${seg.start}${f}`) - 0.5) * 12; hue = random(`gh${seg.start}${f}`) * 90; } break;
    case "flash": flash = [1, 0.55, 0][f] ?? 0; break;
  }
  if (next === "whip") { tx -= out(q) * 38; blur += q * 36; }
  if (next === "zoom") { scale *= 1 + q * q * 1.3; blur += q * 18; }
  if (seg.part === "drop") {
    // scale punch on every beat + shake / chromatic aberration on impact frames
    const fAbs = seg.start + f;
    const lastBeat = Math.max(...C.beats.map(T).filter((b) => b <= fAbs));
    scale *= 1 + 0.15 * Math.exp(-(fAbs - lastBeat) / 2.5);
    if (f < 5) { const k = 5 - f; tx += (random(`sx${fAbs}`) - 0.5) * k * 1.4; rgb = Math.max(rgb, k * 5); }
    if (seg.start === DROP && f < 8) sat = 1.7;
  }
  if (seg.part === "build" && seg.start >= T(B(16)) && f < 3) rgb = Math.max(rgb, 14);
  const shakeY = seg.part === "drop" && f < 5 ? (random(`sy${seg.start}${f}`) - 0.5) * (5 - f) * 1.4 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <RgbFilter d={rgb} />
      <AbsoluteFill style={{
        transform: `translate(${tx}%, ${shakeY}%) scale(${scale})`,
        filter: `${GRADE} saturate(${sat}) hue-rotate(${hue}deg) blur(${blur}px)${rgb > 0.5 ? " url(#rgb)" : ""}`,
      }}>
        <Clip shot={seg.shot} dur={d} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: seg.start === DROP ? C.colors.accent : "#fff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

// ─── look: teal/orange split, crushed blacks, vignette, grain ────────────────
const Look: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: C.colors.teal, mixBlendMode: "soft-light", opacity: 0.45 }} />
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.colors.orange}, transparent 60%)`, mixBlendMode: "overlay", opacity: 0.22 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.85) 100%)" }} />
      <svg viewBox="0 0 540 960" preserveAspectRatio="none" style={{ position: "absolute", width: "100%", height: "100%", mixBlendMode: "overlay", opacity: 0.32 }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 24} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="540" height="960" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// ─── sections ────────────────────────────────────────────────────────────────
const ColdOpen: React.FC = () => {
  const f = useCurrentFrame();
  const { u, width } = useU();
  const logoAt = T(B(0)), wordAt = T(B(2));
  const g = Math.max(0, 1 - (f - logoAt) / 10);
  const jitter = f >= logoAt && f < logoAt + 8 ? (random(`cj${f}`) - 0.5) * 40 * u : 0;
  const word = C.text.coldOpenWord;
  return (
    <AbsoluteFill style={{ background: C.colors.bg, alignItems: "center", justifyContent: "center" }}>
      <RgbFilter d={g * 30} />
      {f >= logoAt && f < wordAt && (
        <div style={{ transform: `translateX(${jitter}px)`, filter: g > 0.05 ? "url(#rgb)" : undefined }}>
          <Wordmark size={130 * u} />
        </div>
      )}
      {f >= wordAt && (
        <Slam at={wordAt} from={3} style={{ ...type(fit(word, width, 330 * u)), transform: `scale(${1 + (f - wordAt) * 0.003})` }}>{word}</Slam>
      )}
    </AbsoluteFill>
  );
};

const BuildText: React.FC = () => {
  const { u, width, height } = useU();
  const f = useCurrentFrame();
  if (f < T(B(7)) || f >= DROP) return null;
  const at = [B(7), B(9), B(11), B(13)].map(T);
  return (
    <AbsoluteFill style={{ padding: 60 * u, justifyContent: "center", gap: 18 * u }}>
      {C.text.buildFragments.map((t, i) => (
        <Slam key={t} at={at[i]} style={{ ...type(fit(t, width, Math.min(190 * u, height * 0.12)), i === 3 ? C.colors.accent : C.colors.ink), transformOrigin: "left center", textShadow: "0 8px 40px rgba(0,0,0,.5)" }}>{t}</Slam>
      ))}
    </AbsoluteFill>
  );
};

const DropText: React.FC = () => {
  const f = useCurrentFrame();
  const { u, width } = useU();
  const nameAt = T(B(27)), nameEnd = T(B(33)), dateAt = T(B(35)), dateEnd = T(B(41));
  const [a, ...b] = C.text.name.split(" ");
  const center: React.CSSProperties = { alignItems: "center", justifyContent: "center", flexDirection: "column", textShadow: "0 10px 60px rgba(0,0,0,.6)" };
  return (
    <>
      {f >= nameAt && f < nameEnd && <AbsoluteFill style={center}>
        <Slam at={nameAt} style={type(fit(a, width, 360 * u))}>{a}</Slam>
        <Slam at={nameAt + 3} style={type(fit(a, width, 360 * u), C.colors.accent)}>{b.join(" ")}</Slam>
      </AbsoluteFill>}
      {f >= dateAt && f < dateEnd && <AbsoluteFill style={center}>
        <Slam at={dateAt} style={type(fit(C.text.date, width, 300 * u))}>{C.text.date}</Slam>
        <Slam at={dateAt + 4} style={{ ...type(110 * u, C.colors.accent), marginTop: 20 * u }}>{C.text.event}</Slam>
      </AbsoluteFill>}
    </>
  );
};

const Hero: React.FC = () => {
  const f = useCurrentFrame();
  const { u, width } = useU();
  const d = HERO[1] - HERO[0];
  const leakX = interpolate(f, [0, d], [-20, 110]);
  const at = [43, 45, 47, 49].map((i) => T(B(i)) - HERO[0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, d], [1.02, 1.2])})`, filter: `${GRADE} blur(${f < 5 ? (1 - f / 5) * 14 : 0}px)` }}>
        <Clip shot={C.hero} dur={d} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${leakX}% 30%, ${C.colors.orange}cc, transparent 40%), radial-gradient(circle at ${100 - leakX}% 80%, ${C.colors.accent}88, transparent 35%)`, mixBlendMode: "screen", opacity: 0.75 }} />
      <AbsoluteFill style={{ padding: 64 * u, justifyContent: "flex-end", paddingBottom: 220 * u, gap: 10 * u }}>
        {C.text.features.map((t, i) => (
          <div key={t} style={{ overflow: "hidden" }}>
            <FeatureLine at={at[i]} text={t} size={fit(t, width, 120 * u)} accent={i === 3} />
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const FeatureLine: React.FC<{ at: number; text: string; size: number; accent: boolean }> = ({ at, text, size, accent }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f - at, fps: F, config: { damping: 13, stiffness: 240 } });
  if (f < at) return null;
  return <div style={{ ...type(size, accent ? C.colors.accent : C.colors.ink), transform: `translateY(${(1 - s) * 110}%)`, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>{text}</div>;
};

const Product: React.FC = () => {
  const f = useCurrentFrame();
  const { u, width, height } = useU();
  const d = PRODUCT[1] - PRODUCT[0];
  const s = spring({ frame: f, fps: F, config: { damping: 14, stiffness: 200 } });
  const cardH = height * 0.74, cardW = Math.min(cardH * 9 / 16, width * 0.86);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ filter: "blur(40px) brightness(0.45) saturate(1.4)", transform: "scale(1.2)" }}>
        <Clip shot={{ ...C.hero, from: C.hero.from + 1.6 }} dur={d} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: (height - cardH) / 2 - 90 * u, ...type(48 * u, C.colors.accent), letterSpacing: "0.04em" }}>{C.text.productLabel}</div>
      <div style={{
        width: cardW, height: cardW * 16 / 9, borderRadius: 44 * u, overflow: "hidden", border: `${5 * u}px solid ${C.colors.accent}`,
        boxShadow: `0 0 ${90 * u}px ${C.colors.accent}99`, transform: `scale(${interpolate(s, [0, 1], [1.9, 1])})`,
      }}>
        <Clip shot={C.product} dur={d} />
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { u, width } = useU();
  const s = spring({ frame: f, fps: F, config: { damping: 15, stiffness: 120 } }); // settles < 1.5 s, then clean hold
  const glow = interpolate(f, [0, 12, 40], [0, 1, 0.55], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.colors.bg, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34 * u }}>
      <div style={{ transform: `scale(${interpolate(s, [0, 1], [0.35, 1])})`, filter: `drop-shadow(0 0 ${60 * u * glow}px ${C.colors.accent})` }}>
        <Wordmark size={fit(C.text.name, width, 190 * u)} />
      </div>
      <Slam at={10} from={1.6} style={{ ...type(54 * u), fontWeight: 700, fontStretch: "100%", letterSpacing: "-0.01em", textTransform: "none" }}>{C.text.tagline}</Slam>
      <Slam at={18} from={1.6} style={{ ...type(64 * u, "#a3a3a3") }}>{C.text.date} · {C.text.event}</Slam>
      <Slam at={26} from={1.5} style={{ ...type(70 * u, C.colors.bg), background: C.colors.accent, padding: `${22 * u}px ${44 * u}px`, borderRadius: 999, marginTop: 20 * u }}>{C.text.cta}</Slam>
      <div style={{ position: "absolute", bottom: 90 * u, ...type(34 * u, "#a3a3a3"), fontWeight: 600, letterSpacing: "0.12em" }}>{C.text.credit}</div>
    </AbsoluteFill>
  );
};

// ─── sound ───────────────────────────────────────────────────────────────────
export const SFX_MARKERS = [
  { t: B(0), sfx: "impact", why: "logo glitch-in" },
  ...EDL.filter((s) => s.shot.in === "whip").map((s) => ({ t: (s.start - 4) / F, sfx: "whoosh", why: "whip pan" })),
  { t: B(19) - 2, sfx: "riser", why: "riser into drop" },
  { t: B(19), sfx: "impact", why: "drop" },
  { t: B(58), sfx: "impact", why: "end-card logo" },
];
const Sound: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const ms = T(C.music.startAt);
  return (
    <>
      <Sequence from={ms}>
        <Audio src={staticFile(C.music.src)} trimBefore={T(C.music.audioStartSec + C.music.startAt)}
          volume={(f) => C.music.volume * interpolate(f + ms, [durationInFrames - 45, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </Sequence>
      {SFX_MARKERS.map((m, i) => (
        <Sequence key={i} from={T(m.t)}>
          <Audio src={staticFile(C.sfx[m.sfx as keyof typeof C.sfx])} volume={m.sfx === "whoosh" ? 0.5 : 0.8} />
        </Sequence>
      ))}
    </>
  );
};

// ─── font ────────────────────────────────────────────────────────────────────
const useFont = () => {
  const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => {
    const ff = new FontFace(C.font.family, `url(${staticFile(C.font.file)})`, { weight: "100 900", stretch: "75% 125%" });
    ff.load().then((x) => { (document.fonts as unknown as Set<FontFace>).add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ─── composition ─────────────────────────────────────────────────────────────
export const Promo: React.FC<{ landscape?: boolean }> = () => {
  useFont();
  return (
    <AbsoluteFill style={{ background: C.colors.bg }}>
      <Sequence durationInFrames={T(B(5))}><ColdOpen /></Sequence>
      {EDL.map((seg, i) => (
        <Sequence key={i} from={seg.start} durationInFrames={seg.end - seg.start}>
          <ShotSeg seg={seg} next={EDL[i + 1]?.shot.in} />
        </Sequence>
      ))}
      <Sequence from={HERO[0]} durationInFrames={HERO[1] - HERO[0]}><Hero /></Sequence>
      <Sequence from={PRODUCT[0]} durationInFrames={PRODUCT[1] - PRODUCT[0]}><Product /></Sequence>
      <Look />
      <BuildText />
      <DropText />
      <Sequence from={END}><EndCard /></Sequence>
      <Sound />
    </AbsoluteFill>
  );
};
