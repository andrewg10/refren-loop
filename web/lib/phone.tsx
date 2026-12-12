"use client";
import { useSyncExternalStore } from "react";

// Dimensiuni reale în puncte (ecran): iPhone 13 mini 375x812 (notch), iPhone 16 393x852 și 16 Pro Max 440x956 (dynamic island).
// Zona sigură de sus (59/62/50 pt) e din memorie, neverificată pe o sursă oficială.
export const PHONES = {
  mini: { label: "mini", w: 375, h: 812, top: 50, notch: true },
  normal: { label: "iPhone", w: 393, h: 852, top: 59, notch: false },
  max: { label: "Pro Max", w: 440, h: 956, top: 62, notch: false },
} as const;
export type PhoneModel = keyof typeof PHONES;
const KEY = "refren_phone";
const EVT = "refren-phone";
const MAX_H = PHONES.max.h;

function snap(): PhoneModel {
  const v = localStorage.getItem(KEY);
  return v === "mini" || v === "max" ? v : "normal";
}
function sub(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}

export function usePhone() {
  const model = useSyncExternalStore(sub, snap, () => "normal" as PhoneModel);
  const p = PHONES[model];
  return { model, ...p, ratio: p.w / p.h, scale: p.h / MAX_H, headerPad: `${(p.top / p.w) * 100}%` };
}

/** 3 butoane: același clip 9:16, pe cele trei telefoane (dimensiunile relative sunt reale). */
export function PhoneSwitch({ className = "" }: { className?: string }) {
  const { model } = usePhone();
  return (
    <div className={`inline-flex shrink-0 rounded-full border border-line p-0.5 ${className}`} role="group" aria-label="Model de telefon">
      {(Object.keys(PHONES) as PhoneModel[]).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={model === m}
          onClick={() => { localStorage.setItem(KEY, m); window.dispatchEvent(new Event(EVT)); }}
          className={`whitespace-nowrap rounded-full px-2.5 py-1 font-label text-[11px] ${model === m ? "bg-accent text-bg" : "text-dim"}`}
        >
          {PHONES[m].label}
        </button>
      ))}
    </div>
  );
}
