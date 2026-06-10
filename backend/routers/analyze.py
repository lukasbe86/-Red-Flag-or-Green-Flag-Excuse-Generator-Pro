from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from services.gemini import generate_verdict
from schemas.schemas import AnalyzeRequest, AnalyzeResponse
from core.database import get_db
from models import FlagAnalysis
from routers.auth import get_current_user, User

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

    result = await generate_verdict(request.situation, request.tone)

    if db and current_user:
        try:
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
        except Exception as e:
            print(f"WARNUNG: Analyse konnte nicht gespeichert werden: {e}")
            db.rollback()

    return result
