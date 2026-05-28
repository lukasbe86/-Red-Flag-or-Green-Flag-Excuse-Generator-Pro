from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import AnalyzeRequest, AnalyzeResponse, ExcuseRequest, ExcuseResponse
from app.services.gemini import generate_verdict, generate_excuse_pro
from app.database import engine
import app.models as models

# Erstellt alle Tabellen in der Datenbank automatisch beim App-Start
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Red Flag / Green Flag & Excuse Generator API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/analyze/", response_model=AnalyzeResponse)
async def analyze_situation(payload: AnalyzeRequest):
    try:
        # Hier rufen wir jetzt den echten Gemini-Service auf
        result = await generate_verdict(payload.situation, payload.tone)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"KI-Analyse fehlgeschlagen: {str(e)}")

@app.post("/api/excuse/", response_model=ExcuseResponse)
async def generate_excuse(payload: ExcuseRequest):
    try:
        # Hier rufen wir jetzt den echten Excuse-Service auf
        result = await generate_excuse_pro(payload.situation, payload.tone, payload.target)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"KI-Ausredengenerierung fehlgeschlagen: {str(e)}")

@app.get("/")
def root():
    return {"status": "online", "message": "Backend läuft mit Gemini 2.5 Flash!"}