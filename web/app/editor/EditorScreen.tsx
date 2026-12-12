"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE, USE_MOCK, isLoading, useRefrenState } from "@/lib/useRefrenState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { AppShell } from "@/components/AppShell";
import { FORMAT_RO, hookToken, type Clip, type ClipFormat, type RefrenState } from "@/lib/contract";
import { leader, pct, totalVotes } from "@/lib/results";

// Editor de clip, în stilul Premiere/DaVinci (bin · monitor · inspector · timeline), pentru pasul „omul retușează
// clipul generat înainte să-l aprobe artistul”. Totul e local în browser (localStorage + export JSON):
// worker-ul nu are încă endpoint de re-randare per clip, iar tokenul de admin nu intră în browser.

type Pos = "top" | "mid" | "bottom";
interface Edit { in_s: number; out_s: number; text: string; t_start: number; t_end: number; pos: Pos; size: number }
const KEY = "refren_edits";
const FPS = 30;
const ORDER: ClipFormat[] = ["pov_text", "lyric_slideshow", "fan_edit", "festival", "song_when"];
const POS_RO: Record<Pos, string> = { top: "Sus", mid: "Mijloc", bottom: "Jos" };
const POS_CSS: Record<Pos, string> = { top: "top-[12%]", mid: "top-[45%]", bottom: "top-[72%]" };

// --hook-a/b/c nu sunt definite în globals.css; editorul are nevoie de culori reale pe piste
const HOOK_COL: Record<string, string> = { A: "#ff4d6d", B: "#5ab0ff", C: "#ffc94d" };
const colorOf = (letter: string) => HOOK_COL[letter] ?? "#ff4d6d";

const tc = (s: number) => {
  const t = Math.max(0, s);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:${String(Math.floor((t % 1) * FPS)).padStart(2, "0")}`;
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const r2 = (v: number) => Math.round(v * 100) / 100;

function loadEdits(): Record<string, Edit> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}
function defaultEdit(c: Clip, dur: number): Edit {
  return { in_s: 0, out_s: dur, text: c.moment_ro, t_start: 0.1, t_end: dur, pos: "bottom", size: 100 };
}

export function EditorScreen() {
  const state = useRefrenState();
  const [selId, setSelId] = useState<string | null>(null);
  if (isLoading(state)) return <LoadingScreen />;
  const clips = state.clips;
  const sel = clips.find((c) => c.id === selId) ?? clips.find((c) => c.status === "ready") ?? clips[0];

  return (
    <AppShell active="/editor">
      <main className="flex h-dvh min-w-0 flex-col gap-3 overflow-hidden p-3">
        <header className="flex items-center justify-between gap-4 px-1">
          <div className="min-w-0">
            <p className="font-label text-[11px] uppercase tracking-widest text-dim">Editor · {state.song.artist}</p>
            <h1 className="truncate font-display text-2xl font-extrabold leading-tight">{state.song.title}</h1>
          </div>
          <p className="hidden text-xs text-dim lg:block">Spațiu = play · I / O = intrare / ieșire · ← → = un cadru</p>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(200px,0.8fr)_minmax(0,1.5fr)_minmax(260px,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-3">
          <Bin state={state} clips={clips} selId={sel?.id} onPick={setSelId} />
          {sel ? <Workspace key={sel.id} clip={sel} state={state} /> : <p className="col-span-2 self-center text-center text-dim">Niciun clip încă.</p>}
        </div>
      </main>
    </AppShell>
  );
}

/** Panoul „Proiect”: toate clipurile pe formate, cu voturi și câștigătorul marcat. */
function Bin({ state, clips, selId, onPick }: { state: RefrenState; clips: Clip[]; selId?: string; onPick: (id: string) => void }) {
  const lead = leader(clips);
  const total = totalVotes(clips);
  const groups = ORDER.map((f) => ({ f, list: clips.filter((c) => c.format === f).sort((a, b) => b.batch - a.batch || b.votes - a.votes) })).filter((g) => g.list.length);
  return (
    <aside className="card row-span-2 flex min-h-0 flex-col overflow-hidden p-0" aria-label="Clipuri">
      <p className="border-b border-line px-4 py-2.5 font-label text-[11px] uppercase tracking-widest text-dim">Proiect · {clips.length} clipuri</p>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {groups.map(({ f, list }) => (
          <div key={f} className="mb-3">
            <p className="px-2 pb-1 font-label text-[11px] uppercase tracking-wider text-dim">{FORMAT_RO[f]}</p>
            {list.map((c) => {
              const tok = hookToken(state, c.hook_id);
              const on = c.id === selId;
              return (
                <button key={c.id} type="button" onClick={() => onPick(c.id)} aria-pressed={on}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-line/50 ${on ? "bg-line ring-1 ring-accent" : ""}`}>
                  <span className="grid h-10 w-6 shrink-0 place-items-center rounded font-display text-sm font-extrabold text-black" style={{ background: colorOf(tok.letter) }}>{tok.letter}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{c.moment_ro}</span>
                    <span className="block font-label text-[10px] uppercase tracking-wider text-dim">
                      batch {c.batch} · {c.status === "ready" ? `${c.votes} voturi · ${pct(c.votes, total)}%` : c.status}
                    </span>
                  </span>
                  {lead?.id === c.id && <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 font-label text-[9px] font-semibold uppercase text-bg">Top</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}

function Workspace({ clip, state }: { clip: Clip; state: RefrenState }) {
  const video = useRef<HTMLVideoElement>(null);
  const [dur, setDur] = useState(10.7);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [videoOk, setVideoOk] = useState(true);
  const [layer, setLayer] = useState(!state.captions);
  const [edit, setEditRaw] = useState<Edit>(() => (typeof window !== "undefined" && loadEdits()[clip.id]) || defaultEdit(clip, 10.7));
  const [saved, setSaved] = useState(true);
  const tok = hookToken(state, clip.hook_id);
  const hook = state.hooks.find((h) => h.id === clip.hook_id);
  const showVideo = !USE_MOCK && clip.status === "ready" && videoOk;

  const setEdit = useCallback((p: Partial<Edit>) => { setEditRaw((e) => ({ ...e, ...p })); setSaved(false); }, []);
  // durata reală vine din video; o editare nouă se întinde pe tot clipul, una salvată doar se încadrează
  const fit = (d: number) => {
    if (!Number.isFinite(d) || d <= 0) return;
    setDur(d);
    setEditRaw((x) => x.out_s === 10.7 && x.t_end === 10.7 ? { ...x, out_s: d, t_end: d } : { ...x, out_s: Math.min(x.out_s, d), t_end: Math.min(x.t_end, d) });
  };
  const seek = useCallback((s: number) => { const v = video.current; if (v) v.currentTime = s; setT(s); }, []);

  // ceasul = video.currentTime; bucla rămâne între intrare și ieșire, ca în preview-ul unui NLE
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v) {
        if (!v.paused && v.currentTime >= edit.out_s - 0.02) v.currentTime = edit.in_s;
        setT(v.currentTime);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [edit.in_s, edit.out_s]);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { if (v.currentTime < edit.in_s || v.currentTime >= edit.out_s - 0.05) v.currentTime = edit.in_s; void v.play().catch(() => {}); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  }, [edit.in_s, edit.out_s]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      const v = video.current;
      const now = v?.currentTime ?? 0;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key === "i" || e.key === "I") setEdit({ in_s: r2(Math.min(now, edit.out_s - 0.5)) });
      else if (e.key === "o" || e.key === "O") setEdit({ out_s: r2(Math.max(now, edit.in_s + 0.5)) });
      else if (e.key === "ArrowLeft") { e.preventDefault(); seek(clamp(now - 1 / FPS, 0, dur)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seek(clamp(now + 1 / FPS, 0, dur)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, seek, setEdit, edit.in_s, edit.out_s, dur]);

  const save = () => { const all = loadEdits(); all[clip.id] = edit; localStorage.setItem(KEY, JSON.stringify(all)); setSaved(true); };
  const reset = () => { setEditRaw(defaultEdit(clip, dur)); setSaved(false); };
  const exportJson = () => {
    const body = { clip_id: clip.id, song_id: state.song.id, hook_id: clip.hook_id, format: clip.format, video_url: clip.video_url, ...edit };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }));
    a.download = `edit-${clip.id}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const capOn = layer && t >= edit.t_start && t <= edit.t_end;

  return (
    <>
      {/* Monitorul de program */}
      <section className="card flex min-h-0 flex-col items-center gap-2 overflow-hidden p-3" aria-label="Previzualizare">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg bg-black" style={{ aspectRatio: "9 / 16" }}>
          {showVideo ? (
            <video ref={video} className="absolute inset-0 h-full w-full object-contain" src={`${API_BASE}${clip.video_url}`} playsInline preload="auto"
              onLoadedMetadata={(e) => fit(e.currentTarget.duration)}
              onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} onError={() => setVideoOk(false)} onClick={toggle} />
          ) : (
            <div className="grid h-full place-items-center p-6 text-center text-sm text-dim">{clip.status === "ready" ? "Video indisponibil aici" : `Clipul e ${clip.status}`}</div>
          )}
          {capOn && (
            <p className={`pointer-events-none absolute inset-x-[8%] ${POS_CSS[edit.pos]} text-center font-display font-extrabold uppercase leading-tight text-white text-balance`}
              style={{ fontSize: `${(edit.size / 100) * 1.35}rem`, WebkitTextStroke: "1px rgba(0,0,0,.85)", paintOrder: "stroke fill", textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>
              {edit.text}
            </p>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-3">
          <span className="font-mono text-sm tabular-nums">{tc(t)}</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => seek(edit.in_s)} className="rounded-full border border-line px-3 py-1.5 text-sm" title="La intrare">⇤</button>
            <button type="button" onClick={toggle} disabled={!showVideo} className="rounded-full bg-accent px-5 py-1.5 text-sm font-semibold text-bg disabled:opacity-40" aria-label={playing ? "Pauză" : "Play"}>{playing ? "❚❚" : "▶"}</button>
            <button type="button" onClick={() => seek(Math.max(edit.in_s, edit.out_s - 0.05))} className="rounded-full border border-line px-3 py-1.5 text-sm" title="La ieșire">⇥</button>
          </div>
          <span className="font-mono text-sm tabular-nums text-dim">{tc(edit.out_s - edit.in_s)}</span>
        </div>
      </section>

      {/* Inspectorul */}
      <aside className="card flex min-h-0 flex-col gap-4 overflow-y-auto p-4" aria-label="Proprietăți">
        <div>
          <p className="font-label text-[11px] uppercase tracking-widest" style={{ color: colorOf(tok.letter) }}>Hook {tok.letter} · {FORMAT_RO[clip.format]} · batch {clip.batch}</p>
          {hook && <p className="mt-1 text-xs text-dim">Ipoteză: {hook.reason_ro}</p>}
        </div>
        <Analysis edit={edit} beats={clip.beats_s ?? []} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-label text-[11px] uppercase tracking-widest text-dim">Text · generat cu AI, editat de om</legend>
          <textarea value={edit.text} onChange={(e) => setEdit({ text: e.target.value })} rows={3} className="w-full resize-none rounded-lg border border-line bg-bg p-2 text-sm" />
          <div className="flex gap-1">
            {(Object.keys(POS_RO) as Pos[]).map((p) => (
              <button key={p} type="button" onClick={() => setEdit({ pos: p })} aria-pressed={edit.pos === p} className={`flex-1 rounded-md border px-2 py-1 text-xs ${edit.pos === p ? "border-accent text-accent" : "border-line text-dim"}`}>{POS_RO[p]}</button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-dim">Mărime
            <input type="range" min={60} max={160} value={edit.size} onChange={(e) => setEdit({ size: Number(e.target.value) })} className="flex-1 accent-[var(--accent)]" />
            <span className="w-9 text-right">{edit.size}%</span>
          </label>
        </fieldset>
        <fieldset className="grid grid-cols-2 gap-2 text-xs">
          <legend className="mb-1 font-label text-[11px] uppercase tracking-widest text-dim">Timp (secunde)</legend>
          <Num label="Intrare" value={edit.in_s} onChange={(v) => setEdit({ in_s: clamp(v, 0, edit.out_s - 0.5) })} />
          <Num label="Ieșire" value={edit.out_s} onChange={(v) => setEdit({ out_s: clamp(v, edit.in_s + 0.5, dur) })} />
          <Num label="Text de la" value={edit.t_start} onChange={(v) => setEdit({ t_start: clamp(v, 0, edit.t_end - 0.2) })} />
          <Num label="Text până la" value={edit.t_end} onChange={(v) => setEdit({ t_end: clamp(v, edit.t_start + 0.2, dur) })} />
        </fieldset>
        <div className="mt-auto flex flex-col gap-2">
          <button type="button" onClick={save} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg">{saved ? "Salvat ✓" : "Salvează editarea"}</button>
          <div className="flex gap-2">
            <button type="button" onClick={exportJson} className="flex-1 rounded-full border border-line px-3 py-2 text-sm">Export JSON</button>
            <button type="button" onClick={reset} className="flex-1 rounded-full border border-line px-3 py-2 text-sm text-dim">Resetează</button>
          </div>
          <p className="text-[11px] leading-snug text-dim">Editarea e salvată local. Pasul următor: re-randare din worker și aprobare de la artist.</p>
        </div>
      </aside>

      {/* Timeline-ul */}
      <Timeline dur={dur} t={t} edit={edit} beats={clip.beats_s ?? []} color={colorOf(tok.letter)} layer={layer} onLayer={setLayer} onSeek={seek} onEdit={setEdit} label={clip.moment_ro} song={state.song.title} />
    </>
  );
}

/** Analiza tăieturii curente (ca „swipe reference” din reel-ul de referință), calculată doar din beats_s și editare. */
function Analysis({ edit, beats }: { edit: Edit; beats: number[] }) {
  const len = Math.max(0.1, edit.out_s - edit.in_s);
  const inCut = beats.filter((b) => b >= edit.in_s && b <= edit.out_s);
  const gaps = beats.slice(1).map((b, i) => b - beats[i]).filter((g) => g > 0.2);
  const bpm = gaps.length ? Math.round(60 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)) : 0;
  const words = edit.text.trim() ? edit.text.trim().split(/\s+/).length : 0;
  const onScreen = Math.max(0.1, Math.min(edit.t_end, edit.out_s) - Math.max(edit.t_start, edit.in_s));
  const hook = Math.min(1.5, len * 0.2), cta = Math.min(1.5, len * 0.15);
  const parts = [
    { name: "Hook", s: hook, c: "var(--accent)" },
    { name: "Corp", s: len - hook - cta, c: "var(--ink)" },
    { name: "Final", s: cta, c: "var(--dim)" },
  ];
  return (
    <div>
      <p className="font-label text-[11px] uppercase tracking-widest text-dim">Analiză tăietură</p>
      <p className="mt-1 font-mono text-xs tabular-nums">{len.toFixed(1)}s · {inCut.length} bătăi{bpm ? ` · ${bpm} BPM` : ""} · {words} cuvinte · {(words / onScreen).toFixed(1)} cuv/s</p>
      <div className="mt-2 flex h-2 gap-px overflow-hidden rounded-sm" role="img" aria-label={parts.map((p) => `${p.name} ${p.s.toFixed(1)} s`).join(", ")}>
        {parts.map((p) => <span key={p.name} style={{ flexGrow: p.s, background: p.c }} />)}
      </div>
      <div className="mt-1 flex justify-between font-label text-[10px] uppercase tracking-wider text-dim">{parts.map((p) => <span key={p.name}>{p.name} {p.s.toFixed(1)}s</span>)}</div>
      {words / onScreen > 3 && <p className="mt-1 text-[11px] text-accent">Prea mult text pentru cât stă pe ecran (peste 3 cuv/s).</p>}
    </div>
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1 text-dim">{label}
      <input type="number" step={0.1} value={r2(value)} onChange={(e) => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) onChange(r2(v)); }}
        className="rounded-md border border-line bg-bg px-2 py-1 font-mono text-sm tabular-nums text-ink" />
    </label>
  );
}

type Drag = "in" | "out" | "cap" | "capStart" | "capEnd" | "head";

/** Timeline cu riglă, V1 (video, tăiat la intrare/ieșire), T1 (text), A1 (audio cu bătăile). Mânere trase cu mouse-ul. */
function Timeline({ dur, t, edit, beats, color, layer, onLayer, onSeek, onEdit, label, song }: {
  dur: number; t: number; edit: Edit; beats: number[]; color: string; layer: boolean; onLayer: (v: boolean) => void;
  onSeek: (s: number) => void; onEdit: (p: Partial<Edit>) => void; label: string; song: string;
}) {
  const lane = useRef<HTMLDivElement>(null);
  const drag = useRef<{ kind: Drag; x0: number; e0: Edit } | null>(null);
  const toS = (clientX: number) => { const r = lane.current!.getBoundingClientRect(); return clamp(((clientX - r.left) / r.width) * dur, 0, dur); };
  const pctOf = (s: number) => `${(s / dur) * 100}%`;

  // un singur handler; pista trasă vine din data-drag (handlere curry-ate încurcă React Compiler-ul)
  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-drag]");
    if (!el) return;
    const kind = el.dataset.drag as Drag;
    el.setPointerCapture(e.pointerId);
    drag.current = { kind, x0: e.clientX, e0: edit };
    if (kind === "head") onSeek(toS(e.clientX));
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const s = r2(toS(e.clientX));
    const ds = ((e.clientX - d.x0) / lane.current!.getBoundingClientRect().width) * dur;
    const { e0 } = d;
    if (d.kind === "head") onSeek(s);
    else if (d.kind === "in") onEdit({ in_s: clamp(s, 0, e0.out_s - 0.5) });
    else if (d.kind === "out") onEdit({ out_s: clamp(s, e0.in_s + 0.5, dur) });
    else if (d.kind === "capStart") onEdit({ t_start: clamp(s, 0, e0.t_end - 0.2) });
    else if (d.kind === "capEnd") onEdit({ t_end: clamp(s, e0.t_start + 0.2, dur) });
    else { const len = e0.t_end - e0.t_start; const st = r2(clamp(e0.t_start + ds, 0, dur - len)); onEdit({ t_start: st, t_end: r2(st + len) }); }
  };
  const up = () => { drag.current = null; };
  const ticks = Array.from({ length: Math.floor(dur) + 1 }, (_, i) => i);
  const handle = "absolute inset-y-0 w-2 cursor-ew-resize bg-ink/90 hover:bg-accent";

  return (
    <section className="card col-span-2 select-none p-3" aria-label="Timeline" onPointerDown={onDown} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="relative grid grid-cols-[56px_1fr] gap-x-2 gap-y-1.5">
        <span />
        <div ref={lane} className="relative h-6 cursor-pointer border-b border-line" data-drag="head">
          {ticks.map((i) => (
            <span key={i} className="absolute bottom-0 h-2 border-l border-dim/60" style={{ left: pctOf(i) }}>
              <span className="absolute -top-3.5 left-1 font-mono text-[10px] text-dim">{i}s</span>
            </span>
          ))}
        </div>

        <TrackLabel name="T1" on={layer} onToggle={() => onLayer(!layer)} />
        <div className="relative h-9 rounded-md bg-bg">
          <div className={`absolute inset-y-1 flex cursor-grab items-center overflow-hidden rounded-md bg-accent/80 px-3 text-xs font-semibold text-bg active:cursor-grabbing ${layer ? "" : "opacity-30"}`}
            style={{ left: pctOf(edit.t_start), width: pctOf(edit.t_end - edit.t_start) }} data-drag="cap">
            <span className="truncate">{edit.text || "(text gol)"}</span>
            <span className={`${handle} left-0 rounded-l-md`} data-drag="capStart" aria-label="Începutul textului" />
            <span className={`${handle} right-0 rounded-r-md`} data-drag="capEnd" aria-label="Sfârșitul textului" />
          </div>
        </div>

        <TrackLabel name="V1" />
        <div className="relative h-14 overflow-hidden rounded-md bg-bg">
          <div className="absolute inset-y-1 left-0 right-0 rounded-md opacity-25" style={{ background: `repeating-linear-gradient(90deg, ${color} 0 28px, transparent 28px 30px)` }} />
          <div className="absolute inset-y-1 overflow-hidden rounded-md border-2 border-ink/80" style={{ left: pctOf(edit.in_s), width: pctOf(edit.out_s - edit.in_s), background: `repeating-linear-gradient(90deg, ${color} 0 28px, color-mix(in srgb, ${color} 70%, black) 28px 30px)` }}>
            <span className="absolute left-3 top-1 max-w-[85%] truncate text-[11px] font-semibold text-bg">{label}</span>
            <span className={`${handle} left-0`} data-drag="in" aria-label="Intrare" />
            <span className={`${handle} right-0`} data-drag="out" aria-label="Ieșire" />
          </div>
        </div>

        <TrackLabel name="A1" />
        <div className="relative h-9 overflow-hidden rounded-md bg-bg" aria-label={`Audio: ${song}, ${beats.length} bătăi`}>
          <div className="absolute inset-y-1 rounded-md bg-ink/10" style={{ left: pctOf(edit.in_s), width: pctOf(edit.out_s - edit.in_s) }} />
          {beats.map((b, i) => (
            <span key={i} className="absolute inset-y-2 w-0.5 rounded-full" style={{ left: pctOf(b), background: i % 4 === 0 ? "var(--accent)" : "var(--dim)", opacity: b >= edit.in_s && b <= edit.out_s ? 1 : 0.3 }} />
          ))}
          <span className="absolute right-2 top-1 text-[10px] text-dim">{song} · bătăi</span>
        </div>
        {/* playhead peste toate pistele (coloana etichetelor = 56px + 8px spațiu) */}
        <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent" style={{ left: `calc(64px + (100% - 64px) * ${clamp(t, 0, dur) / dur})` }}>
          <span className="absolute -left-1.5 top-0 size-3.5 rounded-sm bg-accent" />
        </span>
      </div>
    </section>
  );
}

function TrackLabel({ name, on, onToggle }: { name: string; on?: boolean; onToggle?: () => void }) {
  return (
    <div className="flex items-center gap-1 font-mono text-xs text-dim">
      <span className="font-semibold text-ink">{name}</span>
      {onToggle && (
        <button type="button" onClick={onToggle} aria-pressed={on} title={on ? "Ascunde stratul de text" : "Arată stratul de text"} className={`ml-auto rounded px-1 ${on ? "text-accent" : "text-dim"}`}>{on ? "◉" : "○"}</button>
      )}
    </div>
  );
}
