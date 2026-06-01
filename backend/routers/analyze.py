from fastapi import APIRouter, HTTPException
from services.gemini import generate_verdict
from schemas.schemas import AnalyzeRequest, AnalyzeResponse

router = APIRouter()

@router.post("/", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    if not request.situation.strip():
        raise HTTPException(status_code=400, detail="Situation darf nicht leer sein")
    if len(request.situation) > 1000:
        raise HTTPException(status_code=400, detail="Situation zu lang (max. 1000 Zeichen)")
    result = await generate_verdict(request.situation, request.tone)
    return result
