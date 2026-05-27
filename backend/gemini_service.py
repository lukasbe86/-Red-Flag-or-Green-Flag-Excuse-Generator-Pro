# backend/gemini_service.py
import os
import json
from dotenv import load_dotenv
import google.generativeai as genai
from fastapi import HTTPException

# 1. Umgebungsvariablen laden, um an den API-Key zu kommen
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("KRITISCHER FEHLER: GEMINI_API_KEY ist nicht in der .env konfiguriert!")

# 2. Den Google Generative AI Client mit dem Key initialisieren
genai.configure(api_key=GEMINI_API_KEY)

class GeminiService:
    @staticmethod
    def get_model():
        """
        Initialisiert das Gemini 2.5 Flash Modell mit den passenden Einstellungen.
        Wir erzwingen hier 'application/json' als Ausgabeformat, damit die Antwort
        direkt von Pydantic eingelesen werden kann.
        """
        return genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            generation_config={"response_mime_type": "application/json"}
        )

    @classmethod
    async def analyze_situation(cls, situation: str, tone: str) -> dict:
        """
        Sendet eine zwischenmenschliche Situation an Gemini für das 'Red/Green Flag'-Modul.
        Mappt exakt auf das 'AnalyzeResponse'-Schema und Marinas State.
        """
        model = cls.get_model()
        
        # Ein glasklares System-Prompt stellt sicher, dass die KI nicht frei textet,
        # sondern exakt das JSON-Skelett befüllt, das Marinas ResultPage.jsx benötigt.
        prompt = f"""
        Du bist ein treffsicherer, psychologischer Analyst für zwischenmenschliche Situationen.
        Analysiere die folgende Situation im gewünschten Tonfall: "{tone}".
        
        Situation: "{situation}"
        
        Deine Antwort MUSS ein valides JSON-Objekt sein und exakt diese drei Keys enthalten:
        {{
            "flag": "red" oder "green" (wähle "red" bei toxischem/schlechtem Verhalten, "green" bei gesundem/positivem Verhalten. Wenn es unentschieden oder eine "Yellow Flag" ist, entscheide dich für die dominierende Richtung),
            "score": Eine Zahl von 1 bis 10 (wobei 1 extrem harmlos/schwach ist und 10 eine absolute Katastrophe bei Red oder ein Traum bei Green bedeutet),
            "reason": "Eine ausführliche, psychologisch fundierte Begründung im Tonfall '{tone}', warum du so entschieden hast."
        }}
        
        Gib NUR das JSON-Objekt zurück. Keine Markdown-Formatierung (keine ```json Blöcke), kein Freitext davor oder danach!
        """
        
        try:
            # Da die Library synchron ist, rufen wir sie hier standardmäßig auf
            response = model.generate_content(prompt)
            # Das zurückgegebene JSON-Text-Konstrukt in ein Python-Dictionary umwandeln
            result_data = json.loads(response.text)
            return result_data
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Fehler bei der KI-Analyse: {str(e)}")

    @classmethod
    async def generate_excuse(cls, situation: str, tone: str, target: str) -> dict:
        """
        Generiert eine maßgeschneiderte Ausrede für das 'Excuse Generator Pro'-Modul.
        Mappt exakt auf das 'ExcuseResponse'-Schema und Marinas State.
        """
        model = cls.get_model()
        
        # Das Prompt passt sich dynamisch an den Empfänger (target) und den Tonfall an,
        # genau wie im Frontend spezifiziert.
        prompt = f"""
        Du bist der 'Excuse Generator Pro'. Deine Aufgabe ist es, eine perfekte Ausrede zu erfinden.
        
        Szenario: "{situation}"
        Empfänger der Ausrede: "{target}" (z.B. Chef, Partner, Freunde, Familie)
        Gewünschter Stil/Tonfall: "{tone}"
        
        Deine Antwort MUSS ein valides JSON-Objekt sein und exakt diese drei Keys enthalten:
        {{
            "excuse": "Die fertige, detaillierte Ausrede, perfekt formuliert für den Empfänger '{target}' im Stil '{tone}'. Bereit zum Kopieren und Abschicken.",
            "apology": "Die ehrliche, ungeschönte und aufrichtige Version dessen, was man eigentlich sagen müsste (in Anführungszeichen).",
            "tip": "Ein kurzer, smarter Tipp oder eine psychologische Begründung, warum genau DIESE Ausrede bei '{target}' funktionieren wird."
        }}
        
        Gib NUR das JSON-Objekt zurück. Keine Markdown-Formatierung, kein Freitext!
        """
        
        try:
            response = model.generate_content(prompt)
            result_data = json.loads(response.text)
            return result_data
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Fehler bei der Ausreden-Generierung: {str(e)}")