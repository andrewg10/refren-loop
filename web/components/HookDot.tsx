// Hook-ul apare ca punct mic cu literă, monocrom (redesign 12 Dec: un singur accent pe ecran, deci fără culori de hook).
export function HookDot({ letter, size = 40 }: { letter: string; color?: string; size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full border-2 border-ink font-sans font-bold text-ink"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
      aria-label={`Hook ${letter}`}
    >
      {letter}
    </span>
  );
}
