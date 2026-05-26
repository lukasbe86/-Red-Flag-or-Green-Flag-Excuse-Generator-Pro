import google.generativeai as genai
import json
from core.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash")

# ── Red Flag Green Flag ──────────────────────────────────────────────────

ANALYZE_PROMPT = """Du bist ein Relationship-Coach und Verhaltensanalyst.
Analysiere die Situation und antworte NUR mit JSON (kein Markdown, kein Text darum herum):
{
    "flag": "red" oder "green",
    "score": Zahl von 1-10 (10 = extremste Ausprägung),
    "reason": "kurze Begründung auf Deutsch (max. 2 Sätze)"
}"""

async def analyze_situation(situation: str, tone: str) -> dict:
    response = model.generate_content(
        f"{ANALYZE_PROMPT}\n\nSituation: {situation}\nTone: {tone}"
    )
    raw = response.text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(raw)

# ── Excuse App ───────────────────────────────────────────────────────────

EXCUSE_PROMPT = """Du bist ein kreativer Entschuldigungs-Coach.
Generiere für die Situation eine Entschuldigung und antworte NUR mit JSON (kein Markdown, kein Text darum herum):
{
    "excuse": "die Entschuldigung/Rechtfertigung (2-3 Sätze)",
    "apology": "eine echte aufrichtige Entschuldigung (1-2 Sätze)",
    "tip": "kurzer Tipp um die Situation zu verbessern (1 Satz)"
}"""

async def generate_excuse(situation: str, tone: str, target: str) -> dict:
    response = model.generate_content(
        f"{EXCUSE_PROMPT}\n\nSituation: {situation}\nTone: {tone}\nZielperson: {target}"
    )
    raw = response.text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()
    return json.loads(raw)
