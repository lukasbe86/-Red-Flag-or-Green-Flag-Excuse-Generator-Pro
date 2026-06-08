from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from services.gemini import generate_excuse_pro
from core.database import get_db
from models import Excuse  # Importiert das SQLAlchemy-Modell
from routers.auth import get_current_user, User  # Importiert die Login-Abhängigkeit

router = APIRouter()

class ExcuseRequest(BaseModel):
    situation: str
    tone: str = "ehrlich"  # ehrlich | emotional | dramatisch | humorvoll
    target: str = "partner"  # partner | chef | freunde | eltern

class ExcuseResponse(BaseModel):
    excuse: str
    apology: str
    tip: str

@router.post("/", response_model=ExcuseResponse)
async def create_excuse(
    request: ExcuseRequest, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if not request.situation.strip():
        raise HTTPException(status_code=400, detail="Situation darf nicht leer sein")
    if len(request.situation) > 1000:
        raise HTTPException(status_code=400, detail="Situation zu lang (max. 1000 Zeichen)")
    
    # 1. KI-Antwort generieren (liefert das ExcuseResponse-Pydantic-Objekt)
    result = await generate_excuse_pro(request.situation, request.tone, request.target)
    
    # 2. In der Datenbank speichern (Attribut-Zugriff über die Punkte)
    db_excuse = Excuse(
        situation=request.situation,
        tone=request.tone,
        target=request.target,
        excuse=result.excuse,      # Geändert von .get("excuse") zu .excuse
        apology=result.apology,    # Geändert von .get("apology") zu .apology
        tip=result.tip,            # Geändert von .get("tip") zu .tip
        user_id=current_user.id
    )
    db.add(db_excuse)
    db.commit()
    db.refresh(db_excuse)
    
    return result