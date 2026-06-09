from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from routers import analyze, auth, history, excuse
from core.database import engine, Base
from models import User, Excuse, FlagAnalysis

try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"WARNUNG: DB nicht erreichbar beim Start: {e}")

app = FastAPI(title="Red Flag Green Flag + Excuse App — Shared API", version="1.0.0")

app.add_middleware(
 CORSMiddleware,
 allow_origins=[
 "http://localhost:5173",
 "http://localhost:5174",
 "http://localhost:3000",
 "http://localhost:3001",
 "https://d11bygnckfqylt.cloudfront.net",
 ],
 allow_credentials=True,
 allow_methods=["*"],
 allow_headers=["*"],
)

app.include_router(analyze.router, prefix="/api/analyze", tags=["Red Flag Green Flag"])
app.include_router(excuse.router, prefix="/api/excuse", tags=["Excuse App"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(history.router, prefix="/api/history", tags=["History"])

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/")
def root():
    return {
        "status": "ok",
        "apps": ["Red Flag Green Flag", "Excuse App"],
        "docs": "/docs"
    }

handler = Mangum(app, lifespan="off")
