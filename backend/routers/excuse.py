from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.gemini import generate_excuse_pro

router = APIRouter()

class ExcuseRequest(BaseModel):
    situation: str
    tone: str = "ehrlich" # ehrlich | emotional | dramatisch | humorvoll
    target: str = "partner" # partner | chef | freunde | eltern

class ExcuseResponse(BaseModel):
    excuse: str
    apology: str
    tip: str

@router.post("/", response_model=ExcuseResponse)
async def create_excuse(request: ExcuseRequest):
    if not request.situation.strip():
        raise HTTPException(status_code=400, detail="Situation darf nicht leer sein")
    if len(request.situation) > 1000:
        raise HTTPException(status_code=400, detail="Situation zu lang (max. 1000 Zeichen)")
    result = await generate_excuse_pro(request.situation, request.tone, request.target)
    return result
