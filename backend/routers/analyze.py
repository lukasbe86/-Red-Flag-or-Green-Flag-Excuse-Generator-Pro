from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from services.gemini import generate_verdict
from schemas.schemas import AnalyzeRequest, AnalyzeResponse
from core.database import get_db
from models import FlagAnalysis  # Importiert das SQLAlchemy-Modell
from routers.auth import get_current_user, User  # Importiert die Login-Abhängigkeit

router = APIRouter()

@router.post("/", response_model=AnalyzeResponse)
async def analyze(
    request: AnalyzeRequest, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if not request.situation.strip():
        raise HTTPException(status_code=400, detail="Situation darf nicht leer sein")
    if len(request.situation) > 1000:
        raise HTTPException(status_code=400, detail="Situation zu lang (max. 1000 Zeichen)")
    
    # 1. KI-Analyse generieren (liefert das AnalyzeResponse-Pydantic-Objekt)
    result = await generate_verdict(request.situation, request.tone)
    
    # 2. In der Datenbank speichern (Attribut-Zugriff über die Punkte)
    db_analysis = FlagAnalysis(
        situation=request.situation,
        tone=request.tone,
        flag=result.flag,          
        score=result.score,        
        reason=result.reason,      
        user_id=current_user.id
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    return result