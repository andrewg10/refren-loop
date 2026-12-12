"""The ONLY module that talks to an LLM. Swap provider by rewriting ask_json().
AI-generated output (moment texts, learnings) must be labelled as AI in the UI (Art. 5.2)."""
import json, os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
MODEL = os.getenv("LLM_MODEL", "claude-haiku-5-5")

# Demo must never break if the API/Wi-Fi dies: hardcoded Romanian fallbacks (same as contract/mock.json).
FALLBACK = {
    "pov_text": ["POV: ai ajuns la timp la concert", "POV: începe drop-ul", "POV: o știi pe de rost"],
    "lyric_slideshow": ["Versul care ți-a rămas în cap", "Când intră basul", "Refrenul, încă o dată"],
}


def ask_json(system: str, user: str, max_tokens: int = 600) -> dict:
    """Returns parsed JSON object or raises. Caller owns the fallback."""
    import anthropic
    client = anthropic.Anthropic(timeout=15.0, max_retries=1)  # reads ANTHROPIC_API_KEY
    # forced tool call: the SDK hands back parsed JSON, so quotes like „..." in Romanian text can't break parsing
    msg = client.messages.create(model=MODEL, max_tokens=max_tokens, system=system,
                                 messages=[{"role": "user", "content": user}],
                                 tools=[{"name": "answer", "description": "Return the JSON answer.",
                                         "input_schema": {"type": "object", "additionalProperties": True}}],
                                 tool_choice={"type": "tool", "name": "answer"})
    return next(b.input for b in msg.content if b.type == "tool_use")


def write_moments(song: dict, hooks: list[dict], formats: list[str]) -> dict[tuple[int, str], str]:
    """-> {(hook_index, format): moment_ro}. Always complete: missing/invalid entries use the fallback."""
    out = {(i, f): FALLBACK[f][i % 3] for i in range(len(hooks)) for f in formats}
    try:
        data = ask_json(
            "Scrii texte scurte în limba română pentru clipuri verticale de muzică, în stil fan (TikTok). "
            "Max 9 cuvinte, fără hashtaguri, fără emoji, fără citate din versuri, fără a pretinde că ești un fan real. "
            "Formate: pov_text = începe cu 'POV:' și descrie o situație relatabilă; "
            "lyric_slideshow = un titlu-întrebare sau o frază care introduce refrenul. "
            'Răspunde DOAR cu JSON: {"moments":[{"hook":0,"format":"pov_text","text":"..."}]}',
            json.dumps({"song": f'{song["title"]} - {song["artist"]}',
                        "hooks": [{"hook": i, "reason": h["reason_ro"], "dur_s": round(h["end_s"] - h["start_s"], 1)}
                                  for i, h in enumerate(hooks)],
                        "formats": formats,
                        "need": [{"hook": i, "format": f} for i in range(len(hooks)) for f in formats],
                        "instr": f"Scrie exact {len(hooks) * len(formats)} texte, câte unul pentru fiecare element din 'need'."},
                       ensure_ascii=False))
        for m in data["moments"]:
            k, t = (int(m["hook"]), m["format"]), str(m["text"]).strip()
            if k in out and 3 <= len(t) <= 90:
                out[k] = t
    except Exception as e:  # network, auth, bad JSON: keep the fallbacks
        print(f"[llm] fallback moments: {type(e).__name__}: {e}")
    return out
