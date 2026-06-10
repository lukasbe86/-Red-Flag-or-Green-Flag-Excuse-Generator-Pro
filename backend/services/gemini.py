from fastapi import HTTPException
from pydantic import ValidationError
from google import genai
from google.genai import types
from core.config import settings
from schemas.schemas import AnalyzeResponse, ExcuseResponse

# Verschaerfter Hinweis, der bei Bedarf nach einem Validation-Fehler an den
# Prompt angehaengt wird, damit Gemini den Output strikt als JSON liefert.
STRICT_JSON_HINT = (
    "\n\nWICHTIG: Antworte AUSSCHLIESSLICH mit validem JSON gemaess dem "
    "vorgegebenen Schema. Kein Markdown, keine Code-Fences, kein Text ausserhalb "
    "des JSON-Objekts. Alle Anfuehrungszeichen in den Strings korrekt escapen."
)


def _call_gemini(api_key: str, prompt: str, schema):
    """Ein Aufruf an Gemini mit Schema. Wirft die Original-Exception bei Fehler."""
    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=schema,
        ),
    )
    return schema.model_validate_json(response.text)


def _call_with_retries(base_prompt: str, schema):
    """
    Probiert beide API-Keys durch. Pro Key gibt es zwei Versuche:
    1. Mit dem Basis-Prompt
    2. Bei ValidationError: nochmal mit verschaerftem JSON-Only-Hinweis
    Bei API-Key-Fehlern (Auth/Netz) wird sofort zum naechsten Key gewechselt.
    Wenn alle Versuche scheitern, gibt es eine saubere HTTP 502 statt 500.
    """
    api_keys = settings.gemini_keys_list
    if not api_keys:
        raise HTTPException(
            status_code=503,
            detail="Kein Gemini-API-Key konfiguriert. Bitte Administrator kontaktieren."
        )
    last_error = None

    for key in api_keys:

        # Versuch 1: Basis-Prompt
        try:
            return _call_gemini(key, base_prompt, schema)
        except ValidationError as e:
            print(f"WARNUNG: Gemini-Output passt nicht ins Schema, retry mit striktem Prompt. Fehler: {e}")
            last_error = e
        except Exception as e:
            print(f"WARNUNG: API-Key {key[:12]}... fehlgeschlagen. Versuche Fallback. Fehler: {e}")
            last_error = e
            continue  # Key ist defekt: gleich zum naechsten Key

        # Versuch 2 (nur wenn der erste Versuch wegen ValidationError fehlschlug):
        # gleicher Key, aber schaerferer Prompt
        try:
            return _call_gemini(key, base_prompt + STRICT_JSON_HINT, schema)
        except ValidationError as e:
            print(f"WARNUNG: Auch der strikte Retry lieferte ungueltiges JSON. Wechsle zu naechstem Key. Fehler: {e}")
            last_error = e
            continue
        except Exception as e:
            print(f"WARNUNG: API-Key {key[:12]}... beim Retry fehlgeschlagen. Versuche Fallback. Fehler: {e}")
            last_error = e
            continue

    # Alle Keys und Retries durch -- sauberer 502 statt 500.
    raise HTTPException(
        status_code=502,
        detail="Die KI hat leider keine verwertbare Antwort geliefert. Bitte erneut versuchen."
    )


async def generate_verdict(situation: str, tone: str) -> AnalyzeResponse:
    prompt = f"""
    Analysiere die folgende zwischenmenschliche Situation: "{situation}".
    Gib dein Urteil im Tonfall "{tone}" ab.

    Bestimme, ob es sich um eine 'red' flag (Warnsignal) oder eine 'green' flag (positives Signal) handelt.
    Vergib einen Score von 0 (absolut harmlos/super) bis 10 (extrem toxisch/gefaehrlich).
    Begruende deine Entscheidung ausfuehrlich und treffend im gewaehlten Tonfall.
    """
    return _call_with_retries(prompt, AnalyzeResponse)


async def generate_excuse_pro(situation: str, tone: str, target: str) -> ExcuseResponse:
    prompt = f"""
    Generiere eine Ausrede fuer folgende Situation: "{situation}".
    Der Empfaenger ist: "{target}".
    Der Tonfall der Ausrede MUSS absolut "{tone}" sein.

    Erstelle drei Dinge und liefere sie strikt im geforderten JSON-Schema:
    1. Die perfekte Ausrede (excuse) zum Kopieren im Tonfall "{tone}".
    2. Eine ehrliche, aufrichtige Entschuldigung (apology), falls man doch die Wahrheit sagen will.
    3. Einen kurzen, praktischen Verhaltenstipp (tip), warum diese Ausrede funktioniert.

    WICHTIG: Achte penibel darauf, dass alle Anfuehrungszeichen innerhalb der Texte korrekt
    maskiert sind, damit ein absolut valides JSON-Objekt entsteht. Vermeide Zeilenumbrueche
    innerhalb der JSON-Strings.
    """
    return _call_with_retries(prompt, ExcuseResponse)
