"use client";

/** Tot ecranul pentru proiector: în fullscreen bara laterală dispare (vezi [data-rail] în globals.css). Esc revine. */
export function PresentButton() {
  return (
    <button type="button" title="Prezentare pe tot ecranul (Esc ca să ieși)" aria-label="Prezentare pe tot ecranul"
      onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
      className="mt-auto flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-medium text-dim hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-accent">
      <svg viewBox="0 0 24 24" width="20" height="20" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
      <span className="hidden xl:block">Prezentare</span>
    </button>
  );
}
