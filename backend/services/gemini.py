from google import genai
from google.genai import types
from core.config import settings
from schemas.schemas import AnalyzeResponse, ExcuseResponse

# Client mit dem Key aus der Config initialisieren
client = genai.Client(api_key=settings.GEMINI_API_KEY)

async def generate_verdict(situation: str, tone: str) -> AnalyzeResponse:
    prompt = f"""
    Analysiere die folgende zwischenmenschliche Situation: "{situation}".
    Gib dein Urteil im Tonfall "{tone}" ab.
    
    Bestimme, ob es sich um eine 'red' flag (Warnsignal) oder eine 'green' flag (positives Signal) handelt.
    Vergib einen Score von 0 (absolut harmlos/super) bis 10 (extrem toxisch/gefährlich).
    Begründe deine Entscheidung ausführlich und treffend im gewählten Tonfall.
    """
    
    # Aufruf der Gemini 2.5 Flash API mit erzwungenem JSON-Output-Schema
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=AnalyzeResponse,
        ),
    )
    
    # Gemini gibt valides JSON als String zurück, den Pydantic direkt parsen kann
    return AnalyzeResponse.model_validate_json(response.text)


async def generate_excuse_pro(situation: str, tone: str, target: str) -> ExcuseResponse:
    prompt = f"""
    Generiere eine Ausrede für folgende Situation: "{situation}".
    Der Empfänger ist: "{target}" (z.B. Chef, Partner, Freund).
    Der Tonfall der Ausrede soll "{tone}" sein.
    
    Erstelle drei Dinge:
    1. Die perfekte Ausrede (excuse) zum Kopieren.
    2. Eine ehrliche, aufrichtige Entschuldigung (apology), falls man doch die Wahrheit sagen will.
    3. Einen kurzen, praktischen Verhaltenstipp (tip), warum diese Ausrede funktioniert oder wie man sie rüberbringt.
    """
    
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ExcuseResponse,
        ),
    )
    
    return ExcuseResponse.model_validate_json(response.text)