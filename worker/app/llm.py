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
    "fan_edit": ["Partea asta, pe repeat", "Aici intră refrenul", "Încă o dată, mai tare"],
    "festival": ["când refrenul ăsta pornește la 2 noaptea", "mood: toată sala cântă", "când zici că pleci, dar mai stai o piesă"],
    "song_when": ["Piesa asta când ajungi acasă după o zi lungă", "Piesa asta când ești cu prietenii în mașină",
                  "Piesa asta când vine vara"],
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
            "lyric_slideshow = un titlu-întrebare sau o frază care introduce refrenul; "
            "fan_edit = o replică scurtă (max 6 cuvinte) peste un montaj rapid pe beat; "
            "song_when = începe cu 'Piesa asta când' și descrie un moment din viață; "
            "festival = o replică de meme, cu litere mici, ton de festival/after (ex: 'când...', 'mood: ...'). "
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


FORMAT_RO = {"pov_text": "POV-ul", "lyric_slideshow": "slideshow-ul cu text", "fan_edit": "fan edit-ul",
             "song_when": "formatul „Piesa asta când…”",
             "festival": "stilul festival"}


# only the winning format's rule goes in the prompt: with all of them listed, Claude mixed "POV:" into festival texts
B2_RULE = {"pov_text": "fiecare text începe cu 'POV:'", "song_when": "fiecare text începe cu 'Piesa asta când'",
           "lyric_slideshow": "o întrebare sau o frază care introduce refrenul; nu începe cu 'POV:' sau 'Piesa asta când'",
           "fan_edit": "replică scurtă, max 6 cuvinte; nu începe cu 'POV:' sau 'Piesa asta când'",
           "festival": "replică de meme cu litere mici ('când...', 'mood: ...'); nu începe cu 'POV:' sau 'Piesa asta când'"}


def write_batch2(song: dict, ranked: list[dict], fmt: str, hooks: list[dict]) -> tuple[str, list[str]]:
    """ranked = batch-1 clips by votes desc. -> (one-sentence learning_ro, one new moment per hook, all in fmt)."""
    top = ranked[0]
    learning = (f"Sala a votat {FORMAT_RO.get(fmt, fmt)} ({top['votes']} voturi pentru „{top['moment_ro']}”), "
                f"așa că batch 2 e tot {FORMAT_RO.get(fmt, fmt)}, pe toate cele {len(hooks)} hook-uri.")
    moments = [FALLBACK[fmt][i % 3] for i in range(len(hooks))]
    try:
        data = ask_json(
            "Analizezi voturile live ale unei săli pentru clipuri verticale de muzică și scrii în română. "
            "1) learning: O SINGURĂ propoziție (max 25 cuvinte) despre ce a preferat sala, bazată DOAR pe cifrele primite; "
            "nu inventa cifre, fără nume tehnice (pov_text, hook 0); spune „momentul 1/2/3”, nu „hook”. 2) moments: câte un text nou pentru fiecare hook, în formatul câștigător, în stilul "
            "textului câștigător dar diferit de el. Max 9 cuvinte, fără hashtaguri, emoji sau citate din versuri. "
            f"Regula formatului câștigător: {B2_RULE.get(fmt, 'același stil ca textul câștigător')}. "
            'Răspunde cu JSON: {"learning":"...","moments":[{"hook":0,"text":"..."}]}',
            json.dumps({"song": f'{song["title"]} - {song["artist"]}', "winning_format": FORMAT_RO.get(fmt, fmt),
                        "votes": [{"format": FORMAT_RO.get(c["format"], c["format"]), "hook_nr": c["hook_pos"] + 1, "text": c["moment_ro"],
                                   "votes": c["votes"]} for c in ranked],
                        "need_hooks (folosește aceste indexuri în moments)": list(range(len(hooks)))}, ensure_ascii=False))
        t = str(data.get("learning", "")).strip()
        if 10 <= len(t) <= 240:
            learning = t
        for m in data.get("moments", []):
            i, t = int(m["hook"]), str(m["text"]).strip()
            if 0 <= i < len(hooks) and 3 <= len(t) <= 90:
                moments[i] = t
    except Exception as e:
        print(f"[llm] fallback batch2: {type(e).__name__}: {e}")
    return learning, moments
