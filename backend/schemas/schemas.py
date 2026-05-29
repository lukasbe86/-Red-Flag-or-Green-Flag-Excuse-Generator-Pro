from pydantic import BaseModel, Field

# ==========================================
# RED FLAG / GREEN FLAG MODELS
# ==========================================

class AnalyzeRequest(BaseModel):
    # Entspricht: api.post('/analyze/', { situation, tone })
    situation: str = Field(..., max_length=1000)
    tone: str

class AnalyzeResponse(BaseModel):
    # Entspricht: { flag, score, reason } aus ResultPage.jsx
    flag: str
    score: int
    reason: str


# ==========================================
# EXCUSE GENERATOR MODELS
# ==========================================

class ExcuseRequest(BaseModel):
    # Entspricht: api.post('/excuse/', { situation, tone, target })
    situation: str = Field(..., max_length=1000)
    tone: str
    target: str

class ExcuseResponse(BaseModel):
    # Entspricht: { excuse, apology, tip } aus ExcuseResultPage.jsx
    excuse: str
    apology: str
    tip: str