from google import genai
from google.genai import types
from core.config import settings
from schemas.schemas import AnalyzeResponse, ExcuseResponse

async def generate_verdict(situation: str, tone: str) -> AnalyzeResponse:
    prompt = f"""
    Analysiere die folgende zwischenmenschliche Situation: "{situation}".
    Gib dein Urteil im Tonfall "{tone}" ab.
    
    Bestimme, ob es sich um eine 'red' flag (Warnsignal) oder eine 'green' flag (positives Signal) handelt.
    Vergib einen Score von 0 (absolut harmlos/super) bis 10 (extrem toxisch/gefährlich).
    Begründe deine Entscheidung ausführlich und treffend im gewählten Tonfall.
    """
    
    # 1. Beziehe beide Keys als Liste aus der Config
    api_keys = [settings.GEMINI_API_KEY_PRIMARY, settings.GEMINI_API_KEY_SECONDARY]
    last_error = None

    # 2. Iteriere über die Keys (Rotation/Fallback)
    for key in api_keys:
        try:
            # Client dynamisch mit dem aktuellen Key initialisieren
            current_client = genai.Client(api_key=key)
            
            # Aufruf der Gemini 2.5 Flash API mit erzwungenem JSON-Output-Schema
            response = current_client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AnalyzeResponse,
                ),
            )
            
            # Bei Erfolg: Ergebnis parsen und sofort zurückgeben
            return AnalyzeResponse.model_validate_json(response.text)
            
        except Exception as e:
            # Bei Fehler: Loggen und mit dem nächsten Key fortfahren
            print(f"WARNUNG: API-Key fehlgeschlagen. Versuche Fallback... Fehler: {e}")
            last_error = e
            continue

    # Wenn die Schleife ohne 'return' durchläuft, waren alle Keys erfolglos
    raise Exception(f"Alle konfigurierten API-Keys sind fehlgeschlagen oder verbraucht! Letzter Fehler: {last_error}")


async def generate_excuse_pro(situation: str, tone: str, target: str) -> ExcuseResponse:
    prompt = f"""
    Generiere eine Ausrede für folgende Situation: "{situation}".
    Der Empfänger ist: "{target}".
    Der Tonfall der Ausrede MUSS absolut "{tone}" sein.
    
    Erstelle drei Dinge und liefere sie strikt im geforderten JSON-Schema:
    1. Die perfekte Ausrede (excuse) zum Kopieren im Tonfall "{tone}".
    2. Eine ehrliche, aufrichtige Entschuldigung (apology), falls man doch die Wahrheit sagen will.
    3. Einen kurzen, praktischen Verhaltenstipp (tip), warum diese Ausrede funktioniert.

    WICHTIG: Achte penibel darauf, dass alle Anführungszeichen innerhalb der Texte korrekt maskiert sind, damit ein absolut valides JSON-Objekt entsteht. Vermeide Zeilenumbrüche innerhalb der JSON-Strings.
    """
    
    api_keys = [settings.GEMINI_API_KEY_PRIMARY, settings.GEMINI_API_KEY_SECONDARY]
    last_error = None

    for key in api_keys:
        try:
            current_client = genai.Client(api_key=key)
            
            response = current_client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ExcuseResponse,
                ),
            )
            
            return ExcuseResponse.model_validate_json(response.text)
            
        except Exception as e:
            print(f"WARNUNG: API-Key fehlgeschlagen. Versuche Fallback... Fehler: {e}")
            last_error = e
            continue

    raise Exception(f"Alle konfigurierten API-Keys sind fehlgeschlagen oder verbraucht! Letzter Fehler: {last_error}")