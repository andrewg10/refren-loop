// „ți-a”, „POV-ul”, „hook-ul” nu se rup la cratimă (arată urât la titluri mari)
export function noBreak(text: string) {
  return text.split(" ").map((w, i) => (
    <span key={i}>{i > 0 && " "}{w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}</span>
  ));
}
