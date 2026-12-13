import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadDisplay } from "@remotion/google-fonts/InterTight";
import { loadFont as loadBody } from "@remotion/google-fonts/Inter";
import { config as C, IconName, TransitionStyle } from "./config";

const display = loadDisplay("normal", { weights: ["500", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const body = loadBody("normal", { weights: ["500", "600"], subsets: ["latin", "latin-ext"] }).fontFamily;

const FPS = C.fps;
const S = (sec: number) => Math.round(sec * FPS);
const K = C.depth / 0.5; // 3D multiplier
const ease = Easing.inOut(Easing.cubic);
const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const col = C.colors;
const sc = C.scenes;
const useReal = () => { const { width: W, height: H } = useVideoConfig(); return { W, H, u: Math.min(W, H) / 1080 }; };
// shortcut: landscape shows the 9:16 layout as a centred column over a full-width background; give scenes their own wide layout if 16:9 becomes the main format
const LAND = C.size === "landscape";
const useU = () => { const r = useReal(); return LAND ? { W: 1080, H: 1920, u: 1 } : r; };

// ─── scene wrapper: 15-frame ease-in-out transitions, crossing on the cut ────
const Scene: React.FC<{ range: number[]; style?: TransitionStyle; children: React.ReactNode }> = ({ range, style = C.transition, children }) => {
  const f = useCurrentFrame();
  const a = S(range[0]), b = S(range[1]);
  if (f < a - 5 || f > b + 5) return null;
  const en = ip(f, [a - 5, a + 10], [0, 1]), ex = ip(f, [b - 10, b + 5], [0, 1]);
  const t = style === "zoom" ? `scale(${0.86 + 0.14 * en + 0.22 * ex})` : `translateY(${(1 - en) * 70 - ex * 70}px)`;
  return <AbsoluteFill style={{ opacity: en * (1 - ex), transform: t }}>{children}</AbsoluteFill>;
};

// ─── background: gradient, drifting grid + particles, accent glow, vignette ──
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, u } = useReal();
  const g = 96 * u;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 35%, #15151a 0%, ${col.bg} 70%)` }}>
      <AbsoluteFill style={{
        inset: -g, width: W + 2 * g, height: H + 2 * g, opacity: 0.07,
        backgroundImage: `linear-gradient(${col.ink} 1px, transparent 1px), linear-gradient(90deg, ${col.ink} 1px, transparent 1px)`,
        backgroundSize: `${g}px ${g}px`, transform: `translate(${-(f * 0.12) % g}px, ${-(f * 0.2) % g}px)`,
      }} />
      <div style={{ position: "absolute", left: W * 0.5 - 520 * u + Math.sin(f / 90) * 40 * u, top: H * 0.3 - 520 * u, width: 1040 * u, height: 1040 * u, background: `radial-gradient(circle, ${col.accent}38 0%, transparent 62%)` }} />
      {Array.from({ length: 26 }, (_, i) => {
        const x = random(`px${i}`) * W, sp = 0.15 + random(`ps${i}`) * 0.45, r = (2 + random(`pr${i}`) * 3) * u;
        const y = (((random(`py${i}`) * H - f * sp) % H) + H) % H;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 60 + i) * 10, top: y, width: r, height: r, borderRadius: r, background: i % 5 === 0 ? col.accent : col.ink, opacity: 0.12 + sp * 0.4 }} />;
      })}
      {/* big slow geometry: concentric rings + a dashed orbit */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }} fill="none">
        {[520, 760, 1000].map((r, i) => <circle key={r} cx={W * 0.82} cy={H * 0.16} r={r * u} stroke={col.ink} strokeOpacity={0.05 - i * 0.012} strokeWidth={1.5} />)}
        <circle cx={W * 0.82} cy={H * 0.16} r={640 * u} stroke={col.accent} strokeOpacity={0.28} strokeWidth={2} strokeDasharray={`${6 * u} ${26 * u}`} transform={`rotate(${f * 0.06} ${W * 0.82} ${H * 0.16})`} />
        <circle cx={W * 0.1} cy={H * 0.92} r={420 * u} stroke={col.ink} strokeOpacity={0.05} strokeWidth={1.5} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.75) 100%)" }} />
    </AbsoluteFill>
  );
};

// provisional brand mark (a loop with a playhead dot); config.brand.logo replaces it
const Mark: React.FC<{ size: number }> = ({ size }) => C.brand.logo
  ? <Img src={staticFile(C.brand.logo)} style={{ height: size }} />
  : <svg viewBox="0 0 24 24" width={size} height={size} fill="none"><circle cx={12} cy={12} r={8.5} stroke={col.accent} strokeWidth={3} strokeLinecap="round" strokeDasharray="42 12" transform="rotate(-50 12 12)" /><circle cx={12} cy={12} r={3} fill={col.ink} /></svg>;

// editorial frame: wordmark, scene counter, progress line
const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, u } = useU();
  const order = Object.values(sc);
  const n = order.findIndex((r) => f < S(r[1])) + 1 || order.length;
  const top = 1 - ip(f, [S(sc.end[0]) - 10, S(sc.end[0]) + 5], [0, 1]); // the end card carries the logo itself
  const label: React.CSSProperties = { fontFamily: body, fontWeight: 600, fontSize: 24 * u, letterSpacing: "0.14em", color: col.dim };
  return (
    <>
      {!LAND && <div style={{ position: "absolute", inset: `0 0 ${H - 260 * u}px 0`, background: "linear-gradient(rgba(0,0,0,.8), transparent)", opacity: top }} />}
      <div style={{ position: "absolute", left: 64 * u, right: 64 * u, top: 76 * u, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: top * ip(f, [0, 12], [0, 1]) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 * u, fontFamily: display, fontWeight: 700, fontSize: 34 * u, letterSpacing: "-0.03em", color: col.ink }}><Mark size={40 * u} />{C.brand.name}</div>
        <div style={label}><span style={{ color: col.ink }}>{String(n).padStart(2, "0")}</span> / {String(order.length).padStart(2, "0")}</div>
      </div>
      <div style={{ position: "absolute", left: 64 * u, right: 64 * u, top: H - 96 * u, height: 3 * u, borderRadius: 9, background: col.line }}>
        <div style={{ width: `${(f / S(sc.end[1])) * 100}%`, height: "100%", borderRadius: 9, background: col.accent }} />
      </div>
    </>
  );
};

// ─── icons: stroke draw-on (0.4 s) → soft pop + glow ring ────────────────────
const ICONS: Record<IconName, string> = {
  wave: "M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4",
  heart: "M12 20s-7-4.4-9-8.6A5 5 0 0 1 12 7a5 5 0 0 1 9 4.4C19 15.6 12 20 12 20z",
  scissors: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 8.1 20 20M20 4 8.1 15.9",
  loop: "M4 12a8 8 0 0 1 13.7-5.7L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.7 5.7L4 16M4 20v-4h4",
  chat: "M4 5h16v11H9l-5 4z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  shield: "M12 3l8 3v6c0 4.500-3.300 8-8 9-4.700-1-8-4.500-8-9V6z",
  bolt: "M13 3 5 13h6l-1 8 8-10h-6z",
};
const DrawIcon: React.FC<{ name: IconName; at: number; size: number }> = ({ name, at, size }) => {
  const f = useCurrentFrame() - at;
  const draw = ip(f, [0, 12], [1, 0]);
  const pop = spring({ frame: f - 12, fps: FPS, config: { damping: 9, stiffness: 180 } });
  const ring = ip(f, [12, 30], [0, 1]);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: size, border: `2px solid ${col.accent}`, transform: `scale(${1 + ring * 0.7})`, opacity: f < 12 ? 0 : 0.6 * (1 - ring) }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: size, background: `${col.accent}1f`, border: `1px solid ${col.accent}55` }} />
      <svg viewBox="0 0 24 24" style={{ position: "absolute", inset: size * 0.24, width: size * 0.52, height: size * 0.52, transform: `scale(${1 + 0.16 * Math.sin(Math.min(pop, 1) * Math.PI)})` }}
        fill="none" stroke={col.accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[name]} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
      </svg>
    </div>
  );
};

const glass = (u: number): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,.03))", border: "1px solid rgba(255,255,255,.14)",
  boxShadow: `inset 0 1px 0 rgba(255,255,255,.18), 0 ${24 * u}px ${60 * u}px -${20 * u}px rgba(0,0,0,.8)`, borderRadius: 999,
});

// lower third: one icon + one label at a time
const LowerThirds: React.FC = () => {
  const f = useCurrentFrame();
  const { H, u } = useU();
  return <>{C.features.map((ft) => {
    const a = S(ft.at), b = S(ft.until);
    if (f < a || f > b) return null;
    const en = ip(f, [a, a + 12], [0, 1]), ex = ip(f, [b - 12, b], [0, 1]);
    return (
      <div key={ft.label} style={{ position: "absolute", left: 56 * u, top: H - 250 * u, display: "flex", alignItems: "center", gap: 22 * u, padding: `${16 * u}px ${40 * u}px ${16 * u}px ${16 * u}px`, ...glass(u), opacity: en * (1 - ex), transform: `translateX(${(en - 1) * 60 * u - ex * 60 * u}px)` }}>
        <DrawIcon name={ft.icon} at={a + 6} size={92 * u} />
        <span style={{ fontFamily: display, fontWeight: 700, fontSize: 46 * u, letterSpacing: "-0.03em", color: col.ink, whiteSpace: "nowrap" }}>{ft.label}</span>
      </div>
    );
  })}</>;
};

// ─── scene 1: hook, word by word + highlight sweep ───────────────────────────
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { W, u } = useU();
  const longest = Math.max(...C.hook.lines.map((l) => l.length));
  const size = Math.min(190 * u, (W - 128 * u) / (longest * 0.445));
  let n = 0;
  const lab = ip(f, [2, 14], [0, 1]), sub = ip(f, [58, 74], [0, 1]);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${64 * u}px`, fontFamily: display, fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1.04, color: col.ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 * u, marginBottom: 44 * u, fontFamily: body, fontWeight: 600, fontSize: 26 * u, letterSpacing: "0.14em", lineHeight: 1, color: col.dim, opacity: lab, transform: `translateX(${(lab - 1) * 30 * u}px)` }}>
        <span style={{ width: 14 * u, height: 14 * u, borderRadius: 3 * u, background: col.accent }} />{C.hook.label}
      </div>
      {C.hook.lines.map((line) => (
        <div key={line} style={{ display: "flex", gap: size * 0.22, overflow: "hidden", padding: `${size * 0.06}px ${size * 0.1}px ${size * 0.1}px`, margin: `0 -${size * 0.1}px -${size * 0.1}px` }}>
          {line.split(" ").map((w) => {
            const at = 6 + n++ * 7;
            const s = spring({ frame: f - at, fps: FPS, config: { damping: 22, stiffness: 110 } }); // soft, no overshoot
            const hi = w === C.hook.highlight;
            const sweep = hi ? ip(f, [at + 12, at + 26], [0, 1]) : 0;
            return (
              <span key={w + at} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * size * 0.4}px)` }}>
                {w}
                {hi && <span style={{ position: "absolute", inset: `0 -${size * 0.08}px`, padding: `0 ${size * 0.08}px`, background: col.accent, color: col.bg, borderRadius: size * 0.12, clipPath: `inset(0 ${(1 - sweep) * 100}% 0 0)` }}>{w}</span>}
              </span>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: 56 * u, paddingTop: 36 * u, borderTop: `1.5px solid ${col.line}`, maxWidth: 820 * u, fontFamily: body, fontWeight: 500, fontSize: 36 * u, letterSpacing: "-0.01em", lineHeight: 1.35, color: col.dim, opacity: sub, transform: `translateY(${(1 - sub) * 24 * u}px)`, clipPath: `inset(0 ${(1 - sub) * 100}% 0 0)` }}>{C.hook.sub}</div>
    </AbsoluteFill>
  );
};

// ─── recreated /vote phone ───────────────────────────────────────────────────
const PATH = { // from web/components/FeedChrome.tsx
  heart: "M12 21s-7-4.6-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.4-9.5 9-9.500 9z",
  chat: "M12 4c5 0 9 3.1 9 7s-4 7-9 7c-.9 0-1.8-.1-2.6-.3L4 20l1.3-3.600C3.900 15.100 3 13.600 3 11c0-3.900 4-7 9-7z",
  save: "M6 3h12v18l-6-4.500L6 21z",
  share: "M14 4l7 7-7 7v-4c-5 0-8 1.500-10 5 0-7 4-10.500 10-11z",
};
const Ico: React.FC<{ d: string; s: number }> = ({ d, s }) => <svg viewBox="0 0 24 24" width={s} height={s} fill={col.ink}><path d={d} /></svg>;

const Phone: React.FC<{ w: number; shine: number; tap: number }> = ({ w, shine, tap }) => {
  const q = w / 100, h = w * 2.05;
  return (
    <div style={{ position: "relative", width: w, height: h, padding: 1.7 * q, boxSizing: "border-box", borderRadius: 10.5 * q, background: "linear-gradient(140deg, #5a5a62 0%, #17171a 22%, #0a0a0c 60%, #3a3a40 100%)", boxShadow: `inset 0 0 0 1px rgba(255,255,255,.22), 0 ${16 * q}px ${30 * q}px -${8 * q}px rgba(0,0,0,.95), 0 0 ${46 * q}px -${12 * q}px ${col.accent}77` }}>
    {/* side buttons */}
    <div style={{ position: "absolute", right: -0.7 * q, top: "24%", width: 0.9 * q, height: "9%", borderRadius: q, background: "#2c2c31" }} />
    <div style={{ position: "absolute", left: -0.7 * q, top: "18%", width: 0.9 * q, height: "5%", borderRadius: q, background: "#2c2c31" }} />
    <div style={{ position: "absolute", left: -0.7 * q, top: "26%", width: 0.9 * q, height: "5%", borderRadius: q, background: "#2c2c31" }} />
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#000", borderRadius: 9 * q, overflow: "hidden" }}>
      <OffthreadVideo muted src={staticFile(C.ui.reel)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: "0 0 75% 0", background: "linear-gradient(rgba(0,0,0,.75), transparent)" }} />
      <div style={{ position: "absolute", inset: "60% 0 0 0", background: "linear-gradient(transparent, rgba(0,0,0,.85))" }} />
      <div style={{ position: "absolute", top: 1.6 * q, left: "37%", width: "26%", height: 5 * q, background: "#000", borderRadius: 99 }} />
      <div style={{ position: "absolute", top: 11 * q, width: "100%", display: "flex", justifyContent: "center", gap: 4 * q, fontFamily: body, fontWeight: 600, fontSize: 4.4 * q, color: col.ink }}>
        <span style={{ opacity: 0.6 }}>{C.ui.tabs[0]}</span><span style={{ borderBottom: `${0.6 * q}px solid ${col.ink}`, paddingBottom: q }}>{C.ui.tabs[1]}</span>
      </div>
      <div style={{ position: "absolute", left: 4.5 * q, bottom: 6 * q, right: 22 * q, fontFamily: body, fontSize: 3.9 * q, lineHeight: 1.35, color: col.ink }}>
        <div style={{ fontWeight: 700, fontSize: 4.4 * q }}>{C.ui.handle}</div><div>{C.ui.meta}</div><div style={{ opacity: 0.8 }}>{C.ui.sound}</div>
      </div>
      <div style={{ position: "absolute", right: 4 * q, bottom: 6 * q, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 * q, fontFamily: body, fontSize: 3 * q, color: col.ink }}>
        <div style={{ width: 11 * q, height: 11 * q, borderRadius: 99, background: col.ink, color: col.bg, display: "grid", placeItems: "center", fontFamily: display, fontWeight: 800, fontSize: 5.5 * q }}>R</div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "absolute", top: 0, width: 14 * q, height: 14 * q, borderRadius: 99, border: `2px solid ${col.accent}`, transform: `scale(${1 + tap * 1.1})`, opacity: tap > 0 ? 1 - tap : 0 }} />
          <div style={{ width: 14 * q, height: 14 * q, borderRadius: 99, background: col.accent, display: "grid", placeItems: "center", transform: `scale(${1 - 0.1 * Math.sin(Math.min(tap * 3, 1) * Math.PI)})` }}>
            <svg viewBox="0 0 24 24" width={8.5 * q} height={8.5 * q} fill={col.bg}><path d={PATH.heart} /></svg>
          </div>
          <span style={{ marginTop: 0.8 * q }}>{C.ui.yes}</span>
        </div>
        <Ico d={PATH.chat} s={7.5 * q} /><Ico d={PATH.save} s={7.5 * q} /><Ico d={PATH.share} s={7.5 * q} />
      </div>
      {/* static glass glare + the moving shine pass */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,.10) 0%, transparent 28%)" }} />
      {shine > 0 && shine < 1 && <div style={{ position: "absolute", top: "-20%", height: "140%", width: "45%", left: `${-50 + shine * 160}%`, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.34), transparent)" }} />}
    </div>
    </div>
  );
};

// ─── scenes 2 + 3: phone orbit, floats, hero shine, zoom into the vote ───────
const PhoneStage: React.FC = () => {
  const f = useCurrentFrame();
  const { W, H, u } = useU();
  const a = S(sc.reveal[0]), z0 = S(sc.feature1[0]), b = S(sc.feature1[1]);
  if (f < a - 5 || f > b + 5) return null;
  const w = Math.min(W * 0.56, (H * 0.62) / 2.05), h = w * 2.05, q = w / 100;
  const en = ip(f, [a - 5, a + 13], [0, 1]), ex = ip(f, [b - 10, b + 5], [0, 1]);
  const t = f / FPS;
  const rotY = ip(t, [3, 5.5, 6.25, 7.5, 8.6, 14], [-18, 18, 0, -14, 4, -5]) * K;
  const rotX = ip(t, [3, 8, 8.6], [8, 8, 3]) * K;
  const shine = ip(f, [S(6.25), S(7.5)], [0, 1]);
  const zoom = ip(f, [z0 - 3, z0 + 15], [0, 1]);
  const cy = H * 0.45;
  const fx = W / 2 + w * 0.2, fy = cy + h * 0.36; // zoom focus: heart + vote buttons
  const scale = (0.82 + 0.18 * en) * (1 + 0.62 * zoom) * (1 + 0.5 * ex);
  // taps on the beat during feature 1
  const taps = C.ui.taps.map(S);
  const last = taps.filter((x) => x <= f).pop();
  const tap = last === undefined ? 0 : Math.min(1, (f - last) / 14);
  const votes = C.ui.votesStart + taps.filter((x) => x <= f).length;
  const floats = [
    { x: -0.6, y: -0.56, d: 0.65, at: 4.3 }, { x: 0.3, y: -0.3, d: 1.1, at: 4.6 },
    { x: -0.62, y: 0.2, d: 0.9, at: 4.9 },
  ];
  return (
    <AbsoluteFill style={{ opacity: en * (1 - ex) }}>
      <AbsoluteFill style={{ transformOrigin: `${fx}px ${fy}px`, transform: `translate(${(W / 2 - fx) * zoom}px, ${(H * 0.5 - fy) * zoom}px) scale(${scale})` }}>
        <div style={{ position: "absolute", left: W / 2 - w / 2, top: cy - h / 2 - 8 * q, perspective: 1800 * u }}>
          <div style={{ position: "absolute", left: "-20%", width: "140%", top: h + 26 * q, height: 16 * q, background: "radial-gradient(ellipse, rgba(0,0,0,.9) 0%, transparent 70%)", opacity: en }} />
          <div style={{ transform: `translateY(${(1 - en) * 160 * u}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`, transformStyle: "preserve-3d" }}>
            <Phone w={w} shine={shine} tap={tap} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 * q, marginTop: 5 * q, fontFamily: body, fontSize: 4.6 * q }}>
              <div style={{ height: 13 * q, borderRadius: 99, border: "1px solid rgba(255,255,255,.4)", color: col.ink, display: "grid", placeItems: "center", fontWeight: 600 }}>{C.ui.no}</div>
              <div style={{ height: 13 * q, borderRadius: 99, background: col.accent, color: col.bg, display: "grid", placeItems: "center", fontWeight: 600, boxShadow: `0 0 ${(10 + 30 * (tap > 0 ? 1 - tap : 0)) * q}px ${col.accent}aa` }}>{C.ui.yes}</div>
            </div>
          </div>
        </div>
        {/* floating glass pills at different depths: far = small + soft, near = big + fast */}
        {floats.map((p, i) => {
          const s = spring({ frame: f - S(p.at), fps: FPS, config: { damping: 16, stiffness: 120 } });
          if (f < S(p.at)) return null;
          return (
            <div key={i} style={{
              position: "absolute", left: W / 2 + p.x * w - 16 * q, top: cy + p.y * h, padding: `${2.6 * q}px ${5 * q}px ${2.6 * q}px ${2.6 * q}px`, ...glass(u), borderRadius: 5 * q,
              fontFamily: body, fontWeight: 600, fontSize: 5.2 * q, color: col.ink, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 2.6 * q,
              opacity: s * (1 - zoom) * (p.d < 0.7 ? 0.7 : 1), filter: p.d < 0.7 ? `blur(${1.5 * u}px)` : undefined,
              transform: `translate(${-rotY * p.d * 2.6 * u + Math.sin(f / 40 + i * 2) * 10 * u * p.d}px, ${Math.cos(f / 50 + i) * 14 * u * p.d + (1 - s) * 40 * u}px) scale(${p.d * (0.9 + 0.1 * s)})`,
            }}>
              <span style={{ width: 11 * q, height: 11 * q, borderRadius: 3.2 * q, background: `${col.accent}26`, border: `1px solid ${col.accent}66`, display: "grid", placeItems: "center" }}>
                <svg viewBox="0 0 24 24" width={6 * q} height={6 * q} fill="none" stroke={col.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[C.floats[i].icon]} /></svg>
              </span>
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                <span style={{ fontSize: 3.1 * q, letterSpacing: "0.14em", color: col.dim }}>{C.floats[i].k}</span>{C.floats[i].v}
              </span>
            </div>
          );
        })}
      </AbsoluteFill>
      {/* live vote counter (fixed to the frame, not to the camera) */}
      {f >= S(9.5) && (() => {
        const s = ip(f, [S(9.5), S(9.5) + 12], [0, 1]) * (1 - ip(f, [S(13.25), S(13.25) + 10], [0, 1]));
        return (
          <div style={{ position: "absolute", right: 56 * u, top: 200 * u, padding: `${18 * u}px ${34 * u}px`, ...glass(u), borderRadius: 36 * u, opacity: s, transform: `translateY(${(1 - s) * -30 * u}px)`, textAlign: "right" }}>
            <div style={{ fontFamily: display, fontWeight: 800, fontSize: 92 * u, letterSpacing: "-0.04em", color: col.ink, lineHeight: 1 }}><Rolling value={votes} size={92 * u} /></div>
            <div style={{ fontFamily: body, fontWeight: 600, fontSize: 26 * u, letterSpacing: "0.08em", textTransform: "uppercase", color: col.dim }}>{C.ui.votesLabel}</div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// rolling digits: each column eases to its digit
const Rolling: React.FC<{ value: number; size: number; progress?: number }> = ({ value, size, progress }) => {
  const digits = String(value).split("").map(Number);
  return (
    <span style={{ display: "inline-flex", height: size, overflow: "hidden", verticalAlign: "bottom" }}>
      {digits.map((d, i) => {
        // with `progress` (0→1) the column rolls up from 0; otherwise it springs to the digit when the value changes
        const pos = progress !== undefined ? d * ease(Math.min(1, progress * (1 + (digits.length - 1 - i) * 0.25))) : d;
        return (
          <span key={i} style={{ display: "flex", flexDirection: "column", marginLeft: i ? -size * 0.04 : 0, transform: `translateY(${-pos * size}px)` }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n} style={{ height: size, lineHeight: `${size}px` }}>{n}</span>)}
          </span>
        );
      })}
    </span>
  );
};

// ─── scene 4: wall cards cascade in depth, path → lesson → batch 2 ───────────
const Loop: React.FC = () => {
  const f = useCurrentFrame() - S(sc.feature2[0]);
  const { W, H, u } = useU();
  const cw = Math.min(W * 0.3, H * 0.2), ch = cw * 1.78;
  const top = H * 0.17, lessonY = top + ch + 250 * u, batchY = lessonY + 330 * u;
  const lay = [{ x: -1.08, z: -220, ry: 20 }, { x: 0, z: 0, ry: 0 }, { x: 1.08, z: -220, ry: -20 }];
  const path1 = ip(f, [S(2), S(2.6)], [0, 1]), lesson = ip(f, [S(2.5), S(2.5) + 14], [0, 1]);
  const path2 = ip(f, [S(3.8), S(4.3)], [0, 1]), batch = ip(f, [S(4.2), S(4.2) + 14], [0, 1]);
  const leadX = W / 2;
  const dotted = (y0: number, y1: number, p: number) => (
    <svg style={{ position: "absolute", left: leadX - 10, top: y0, width: 20, height: y1 - y0, clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` }}>
      <line x1={10} y1={4} x2={10} y2={y1 - y0 - 4} stroke={col.accent} strokeWidth={4 * u} strokeLinecap="round" strokeDasharray={`0.1 ${14 * u}`} />
      {p > 0 && p < 1 && <circle cx={10} cy={4 + (y1 - y0 - 8) * p} r={8 * u} fill={col.ink} />}
    </svg>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top, width: W, height: ch + 170 * u, perspective: 1600 * u, transformStyle: "preserve-3d" }}>
        {C.ui.wall.map((c, i) => {
          const s = spring({ frame: f - 6 - i * 5, fps: FPS, config: { damping: 15, stiffness: 110 } });
          const grow = ip(f, [S(1) + i * 4, S(2.2) + i * 4], [0, 1]);
          const L = lay[i];
          return (
            <div key={i} style={{ position: "absolute", left: W / 2 - cw / 2 + L.x * cw, width: cw, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 140 * u}px) translateZ(${L.z * K * u}px) rotateY(${L.ry * K + Math.sin(f / 70) * 3}deg) rotateX(${(1 - s) * 25}deg)` }}>
              {c.lead && <div style={{ position: "absolute", top: -22 * u, left: "50%", transform: `translateX(-50%) scale(${ip(f, [S(1.6), S(1.6) + 10], [0, 1])})`, zIndex: 2, padding: `${8 * u}px ${22 * u}px`, borderRadius: 99, background: col.accent, color: col.bg, fontFamily: body, fontWeight: 600, fontSize: 22 * u, letterSpacing: "0.14em" }}>{C.leadBadge}</div>}
              <div style={{ height: ch, borderRadius: cw * 0.11, overflow: "hidden", position: "relative", border: `${5 * u}px solid #1a1a1a`, boxShadow: c.lead ? `0 0 0 ${3 * u}px ${col.accent}, 0 0 ${60 * u}px -${10 * u}px ${col.accent}` : `0 0 0 1.5px ${col.line}, inset 0 1px 0 rgba(255,255,255,.2)` }}>
                <Img src={staticFile(c.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: "55% 0 0 0", background: "linear-gradient(transparent, rgba(0,0,0,.85))" }} />
                <div style={{ position: "absolute", left: cw * 0.08, bottom: cw * 0.08, fontFamily: body, fontWeight: 600, fontSize: cw * 0.085, color: col.ink }}>{c.label}</div>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 14 * u, fontFamily: display, fontWeight: 800, fontSize: 60 * u, letterSpacing: "-0.04em", color: c.lead ? col.accent : col.ink }}>
                <span>{Math.round(c.votes * grow)}</span>
                <span style={{ fontFamily: body, fontWeight: 600, fontSize: 24 * u, letterSpacing: "0.06em", color: col.dim }}>{Math.round(c.share * grow)}%</span>
              </div>
              <div style={{ height: 10 * u, borderRadius: 99, background: col.line, marginTop: 6 * u, overflow: "hidden" }}>
                <div style={{ width: `${c.share * grow}%`, height: "100%", borderRadius: 99, background: c.lead ? col.accent : col.ink }} />
              </div>
            </div>
          );
        })}
      </div>
      {dotted(top + ch + 150 * u, lessonY - 10 * u, path1)}
      <div style={{ position: "absolute", left: W * 0.08, width: W * 0.84, top: lessonY, padding: `${30 * u}px ${36 * u}px`, ...glass(u), borderRadius: 28 * u, borderLeft: `${6 * u}px solid ${col.accent}`, opacity: lesson, transform: `translateY(${(1 - lesson) * 40 * u}px) scale(${0.96 + 0.04 * lesson})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 * u, fontFamily: body, fontWeight: 600, fontSize: 24 * u, letterSpacing: "0.12em", color: col.accent }}>
          <svg viewBox="0 0 24 24" width={30 * u} height={30 * u} fill="none" stroke={col.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={ICONS.loop} /></svg>{C.ui.lessonLabel}
        </div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 44 * u, letterSpacing: "-0.03em", lineHeight: 1.15, color: col.ink, marginTop: 12 * u }}>{C.ui.lesson}</div>
      </div>
      {dotted(lessonY + 235 * u, batchY - 10 * u, path2)}
      <div style={{ position: "absolute", left: 0, width: W, top: batchY, display: "flex", justifyContent: "center", opacity: batch, transform: `scale(${0.9 + 0.1 * batch})` }}>
        <div style={{ padding: `${18 * u}px ${40 * u}px`, borderRadius: 99, background: col.accent, color: col.bg, fontFamily: display, fontWeight: 700, fontSize: 40 * u, letterSpacing: "-0.02em" }}>{C.ui.batch2}</div>
      </div>
    </AbsoluteFill>
  );
};

// optical centring of the digits inside the ring, in em (measured on a rendered frame)
const NUDGE = [0.0357, -0.0964];

// ─── scene 5: proof ──────────────────────────────────────────────────────────
const Proof: React.FC = () => {
  const f = useCurrentFrame() - S(sc.proof[0]);
  const { u } = useU();
  const p = ip(f, [8, 60], [0, 1]);
  const R = 290 * u, sw = 12 * u, c = 2 * Math.PI * R, size = 280 * u;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 36 * u }}>
      <div style={{ fontFamily: body, fontWeight: 600, fontSize: 28 * u, letterSpacing: "0.14em", color: col.dim }}>{C.proof.top}</div>
      <div style={{ position: "relative", width: 2 * R + sw, height: 2 * R + sw, display: "grid", placeItems: "center" }}>
        <svg width={2 * R + sw} height={2 * R + sw} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
          {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 2 * Math.PI, c0 = R + sw / 2, r0 = R - 34 * u, r1 = R - (i % 5 ? 46 : 58) * u; return <line key={i} x1={c0 + r0 * Math.cos(a)} y1={c0 + r0 * Math.sin(a)} x2={c0 + r1 * Math.cos(a)} y2={c0 + r1 * Math.sin(a)} stroke={i / 60 <= p ? col.accent : col.ink} strokeOpacity={i / 60 <= p ? 0.9 : 0.18} strokeWidth={2.5 * u} strokeLinecap="round" />; })}
          <circle cx={R + sw / 2} cy={R + sw / 2} r={R} fill="none" stroke={col.line} strokeWidth={sw} />
          <circle cx={R + sw / 2} cy={R + sw / 2} r={R} fill="none" stroke={col.accent} strokeWidth={sw} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - (p * C.proof.ring) / 100)} />
        </svg>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: size, letterSpacing: 0, color: col.ink, transform: `translate(${NUDGE[0] * size}px, ${NUDGE[1] * size}px)` }}><Rolling value={C.proof.value} size={size} progress={p} /></div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 72 * u, letterSpacing: "-0.035em", color: col.ink }}>{C.proof.label}</div>
        <div style={{ fontFamily: body, fontWeight: 500, fontSize: 34 * u, color: col.dim, marginTop: 10 * u }}>{C.proof.sub}</div>
      </div>
      <div style={{ display: "flex", marginTop: 20 * u, borderTop: `1.5px solid ${col.line}` }}>
        {C.proof.stats.map((st, i) => {
          const a = ip(f, [40 + i * 6, 54 + i * 6], [0, 1]);
          return (
            <div key={st.l} style={{ padding: `${26 * u}px ${44 * u}px 0`, borderLeft: i ? `1.5px solid ${col.line}` : undefined, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 20 * u}px)` }}>
              <div style={{ fontFamily: display, fontWeight: 800, fontSize: 64 * u, letterSpacing: "-0.04em", color: col.ink, lineHeight: 1 }}>{st.n}</div>
              <div style={{ fontFamily: body, fontWeight: 600, fontSize: 22 * u, letterSpacing: "0.14em", textTransform: "uppercase", color: col.dim, marginTop: 8 * u }}>{st.l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ─── scene 6: end card (the one slightly more energetic hit) ─────────────────
const EndCard: React.FC = () => {
  const f = useCurrentFrame() - S(sc.end[0]);
  const { W, u } = useU();
  const s = spring({ frame: f - 4, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const glow = ip(f, [4, 20, 50], [0, 1, 0.5]);
  const line = (at: number) => { const p = ip(f, [at, at + 14], [0, 1]); return { opacity: p, transform: `translateY(${(1 - p) * 30 * u}px)` }; };
  const size = Math.min(190 * u, (W * 0.84) / (C.brand.name.length * 0.5));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 30 * u }}>
      <div style={{ position: "absolute", width: 1100 * u, height: 1100 * u, background: `radial-gradient(circle, ${col.accent}55 0%, transparent 60%)`, opacity: glow, transform: `scale(${0.7 + 0.3 * glow})` }} />
      <div style={{ position: "relative", transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -90}deg)`, opacity: Math.min(1, s * 2), marginBottom: 6 * u }}><Mark size={150 * u} /></div>
      <div style={{ position: "relative", transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 2) }}>
        {C.brand.logo
          ? null
          : <div style={{ fontFamily: display, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", color: col.ink, whiteSpace: "nowrap" }}>{C.brand.name}</div>}
      </div>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 52 * u, letterSpacing: "-0.03em", color: col.bg, background: col.accent, padding: `${22 * u}px ${52 * u}px`, borderRadius: 99, marginTop: 14 * u, boxShadow: `0 0 ${60 * u}px -${10 * u}px ${col.accent}`, ...line(22) }}>{C.end.cta}</div>
      <div style={{ fontFamily: body, fontWeight: 600, fontSize: 28 * u, letterSpacing: "0.12em", textTransform: "uppercase", color: col.dim, ...line(32) }}>{C.end.meta}</div>
      <div style={{ position: "absolute", bottom: 110 * u, fontFamily: body, fontWeight: 500, fontSize: 26 * u, letterSpacing: "0.1em", color: col.dim, ...line(40) }}>{C.brand.credit}</div>
    </AbsoluteFill>
  );
};

// light-sweep wipe across the frame (18 frames)
const Sweep: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - S(at) + 9;
  const { W } = useU();
  if (f < 0 || f > 18) return null;
  return <div style={{ position: "absolute", top: "-10%", height: "120%", width: W * 0.5, left: ip(f, [0, 18], [-W * 0.6, W * 1.1]), transform: "skewX(-16deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent)" }} />;
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { W, H } = useReal();
  if (!LAND) return <>{children}</>;
  const k = H / 1920;
  return <div style={{ position: "absolute", left: (W - 1080 * k) / 2, top: 0, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: "top left" }}>{children}</div>;
};

export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: col.bg }}>
    <Background />
    <Stage>
    <Scene range={sc.hook}><Hook /></Scene>
    <PhoneStage />
    <Scene range={sc.feature2}><Loop /></Scene>
    <Scene range={sc.proof} style="slide"><Proof /></Scene>
    <Scene range={[sc.end[0], sc.end[1] + 1]}><EndCard /></Scene>
    <LowerThirds />
    <Chrome />
    <Sweep at={sc.end[0]} />
    </Stage>
    {C.audio.music && <Audio src={staticFile(C.audio.music)} trimBefore={S(C.audio.musicStartSec)}
      volume={(f) => C.audio.musicVolume * ip(f, [0, 12], [0, 1]) * ip(f, [S(sc.end[1]) - 45, S(sc.end[1]) - 1], [1, 0])} />}
    {C.sfx.map((x, i) => <Sequence key={i} from={S(x.t)}><Audio src={staticFile(x.file)} volume={x.volume} /></Sequence>)}
    {C.audio.voiceover && <Audio src={staticFile(C.audio.voiceover)} />}
  </AbsoluteFill>
);
