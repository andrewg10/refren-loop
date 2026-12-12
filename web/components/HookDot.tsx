// Hook-ul apare DOAR ca punct mic cu literă (regula de design: culorile de hook nu colorează suprafețe).
export function HookDot({ letter, color, size = 40 }: { letter: string; color: string; size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full font-sans font-bold text-bg"
      style={{ background: color, width: size, height: size, fontSize: Math.round(size * 0.5) }}
      aria-label={`Hook ${letter}`}
    >
      {letter}
    </span>
  );
}
