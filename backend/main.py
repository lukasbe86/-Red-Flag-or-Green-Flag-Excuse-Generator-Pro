# backend/main.py
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

# Eigene Module importieren
import models
import schemas
from database import engine, get_db
from gemini_service import GeminiService

# 1. Datenbanktabellen automatisch in PostgreSQL anlegen, falls sie noch nicht existieren.
# (Später im echten Produktivbetrieb übernimmt das ein Migrationswerkzeug wie Alembic).
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Red Flag or Green Flag? & Excuse Generator Pro API",
    description="Backend für das Techstarter Kurs 25-06 Abschlussprojekt",
    version="1.0.0"
)

# 2. CORS-Middleware einrichten. 
# Das ist essenziell, damit Marinas React-App (z.B. auf localhost:3000 oder Port 80)
# Daten von dieser API (localhost:8000) abfragen darf.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Im Docker-/Produktivbetrieb später auf die echte Frontend-URL einschränken
    allow_credentials=True,
    allow_methods=["*"],  # Erlaubt GET, POST, DELETE etc.
    allow_headers=["*"],  # Erlaubt u.a. das Authorization-Header für JWT-Tokens
)

# ==========================================
# GEMEINSAME ATTRACTION: KI-ENDPUNKTE
# ==========================================

@app.post("/api/analyze/", response_model=schemas.AnalyzeResponse)
async def analyze_situation(request: schemas.AnalyzeRequest, db: Session = Depends(get_db)):
    """
    Nimmt eine Situation aus dem Frontend entgegen, jagt sie durch Gemini
    und liefert das fertige Urteil zurück.
    """
    # 1. Gemini über den Service aufrufen und das strukturierte Dict abholen
    ki_result = await GeminiService.analyze_situation(situation=request.situation, tone=request.tone)
    
    # TODO (Lukas): Wenn ein User eingeloggt ist (JWT), den Eintrag in der DB speichern!
    # Für den anonymen MVP-Start geben wir das Ergebnis direkt an Marinas Frontend zurück.
    return ki_result


@app.post("/api/excuse/", response_model=schemas.ExcuseResponse)
async def generate_excuse(request: schemas.ExcuseRequest, db: Session = Depends(get_db)):
    """
    Generiert eine maßgeschneiderte Ausrede basierend auf Situation, Tonfall und Empfänger.
    """
    # 1. Ausrede über den Gemini-Service generieren lassen
    ki_result = await GeminiService.generate_excuse(
        situation=request.situation, 
        tone=request.tone, 
        target=request.target
    )
    
    # TODO (Lukas): Wenn JWT vorhanden ist, den Eintrag für die HistoryPage in der DB loggen!
    return ki_result


# ==========================================
# TODO (David/Person 3): AUTHENTIFIZIERUNG ENDPUNKTE
# ==========================================

@app.post("/api/auth/register", response_model=schemas.Token)
def register_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Registriert einen neuen User, hasht das Passwort mit Bcrypt
    und gibt direkt ein gültiges JWT-Token zurück.
    """
    # Dummy-Implementierung, damit Marinas Frontend beim Testen keinen 404-Fehler wirft:
    return {"access_token": "dummy_token_registration_successful", "token_type": "bearer"}


@app.post("/api/auth/login", response_model=schemas.Token)
def login_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Prüft die Credentials des Nutzers und stellt bei Erfolg ein JWT-Token aus.
    """
    # Dummy-Implementierung für die lokale Überbrückung:
    return {"access_token": "dummy_token_login_successful", "token_type": "bearer"}


# ==========================================
# TODO (Roman/Person 4): USER-HISTORY ENDPUNKTE
# ==========================================

@app.get("/api/history/", response_model=List[schemas.HistoryItem])
def get_user_history(db: Session = Depends(get_db)):
    """
    Gibt die kombinierten Verläufe (Analysen & Ausreden) des aktuell eingeloggten Nutzers zurück.
    """
    # Statische Mock-Daten, damit Marina das Layout der 'HistoryPage.jsx' bereits testen kann:
    return [
        {
            "id": 1,
            "type": "analysis",
            "situation": "Mein Kumpel hat Kinokarten für meinen Geburtstag gekauft, verlangt aber jetzt das Geld zurück.",
            "tone": "direkt",
            "created_at": datetime.now(),
            "details": {
                "flag": "red",
                "score": 8,
                "reason": "Das ist ein absoluter Geiz-Move und bricht den ungeschriebenen Geburtstags-Kodex."
            }
        },
        {
            "id": 2,
            "type": "excuse",
            "situation": "Ich habe verschlafen und die Keynote verpasst.",
            "tone": "formell",
            "target": "boss",
            "created_at": datetime.now(),
            "details": {
                "excuse": "Sehr geehrte(r) Frau/Herr..., aufgrund eines unvorhergesehenen Ausfalls der lokalen Netzinfrastruktur war mein Wecksystem offline...",
                "apology": "Ich habe einfach die Schlummertaste dreimal gedrückt.",
                "tip": "Klingt hochprofessionell und schiebt die Schuld elegant auf die Technik."
            }
        }
    ]


@app.delete("/api/history/{item_id}")
def delete_history_item(item_id: int, db: Session = Depends(get_db)):
    """
    Löscht einen spezifischen Eintrag aus der History des Users.
    """
    return {"status": "success", "message": f"Eintrag {item_id} erfolgreich gelöscht."}


# Start-Route für einen schnellen Browser-Test (http://localhost:8000/)
@app.get("/")
def read_root():
    return {"status": "online", "message": "Backend für Red/Green Flag & Excuse Generator läuft!"}