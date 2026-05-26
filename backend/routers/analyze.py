from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.claude_service import analyze_situation

router = APIRouter()

class AnalyzeRequest(BaseModel):
    situation: str
    tone: str = "ehrlich" # ehrlich | emotional | formell | humorvoll

class AnalyzeResponse(BaseModel):
    flag: str # "red" | "green"
    score: int # 1-10
    reason: str
    excuse: str | None = None

@router.post("/", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    if not request.situation.strip():
    raise HTTPException(status_code=400, detail="Situation darf nicht leer sein")
    if len(request.situation) > 1000:
    raise HTTPException(status_code=400, detail="Situation zu lang (max. 1000 Zeichen)")
    result = await analyze_situation(request.situation, request.tone)
    return result
