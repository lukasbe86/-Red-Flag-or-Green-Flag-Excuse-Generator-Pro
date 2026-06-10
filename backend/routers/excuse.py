from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from services.gemini import generate_excuse_pro
from core.database import get_db
from models import Excuse
from routers.auth import get_current_user, User

router = APIRouter()

class ExcuseRequest(BaseModel):
    situation: str
    tone: str = "ehrlich"
    target: str = "partner"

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

    result = await generate_excuse_pro(request.situation, request.tone, request.target)

    if db and current_user:
        try:
            db_excuse = Excuse(
                situation=request.situation,
                tone=request.tone,
                target=request.target,
                excuse=result.excuse,
                apology=result.apology,
                tip=result.tip,
                user_id=current_user.id
            )
            db.add(db_excuse)
            db.commit()
        except Exception as e:
            print(f"WARNUNG: Excuse konnte nicht gespeichert werden: {e}")
            db.rollback()

    return result
