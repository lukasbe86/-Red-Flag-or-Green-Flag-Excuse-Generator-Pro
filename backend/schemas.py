# backend/schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# ==========================================
# 1. AUTHENTIFIZIERUNG (SCHEAMAS)
# ==========================================

class UserUserBase(BaseModel):
    """Basis-Schema für User-Daten, das die E-Mail-Syntax validiert."""
    email: EmailStr

class UserCreate(UserUserBase):
    """Erwartet die Daten bei der Registrierung (/auth/register)."""
    password: str

class UserResponse(UserUserBase):
    """Definiert, welche User-Daten an das Frontend zurückgegeben werden dürfen (Sicherheit: Kein Passwort!)."""
    id: int
    created_at: datetime

    class Config:
        # Erlaubt Pydantic, direkt mit SQLAlchemy-Modellobjekten zu arbeiten (z.B. user.id statt user['id'])
        from_attributes = True

class Token(BaseModel):
    """Das Format, welches das Frontend nach erfolgreichem Login für den 'localStorage' erhält."""
    access_token: str
    token_type: str


# ==========================================
# 2. RED FLAG / GREEN FLAG (SCHEMAS)
# ==========================================

class AnalyzeRequest(BaseModel):
    """Validiert den eingehenden JSON-Body von Marinas 'HomePage.jsx'."""
    situation: str
    tone: str

class AnalyzeResponse(BaseModel):
    """
    Gibt die Struktur vor, die an 'ResultPage.jsx' gesendet wird.
    Mappt exakt auf Marinas JavaScript-Variablen: result.flag, result.score, result.reason
    """
    flag: str    # "red" oder "green"
    score: int   # 1 bis 10
    reason: str

    class Config:
        from_attributes = True


# ==========================================
# 3. EXCUSE GENERATOR (SCHEMAS)
# ==========================================

class ExcuseRequest(BaseModel):
    """Validiert den eingehenden JSON-Body von Marinas 'ExcusePage.jsx'."""
    situation: str
    tone: str
    target: str

class ExcuseResponse(BaseModel):
    """
    Gibt die Struktur vor, die an 'ExcuseResultPage.jsx' gesendet wird.
    Mappt exakt auf Marinas JavaScript-Variablen: result.excuse, result.apology, result.tip
    """
    excuse: str
    apology: str
    tip: str

    class Config:
        from_attributes = True


# ==========================================
# 4. HISTORY / VERLAUF (SCHEMAS)
# ==========================================

class HistoryItem(BaseModel):
    """
    Ein universelles Schema für die 'HistoryPage.jsx'.
    Da wir zwei verschiedene Typen (Analysen und Ausreden) im Verlauf anzeigen wollen,
    nutzen wir ein flexibles 'details'-Dictionary, um beide Welten sauber zu vereinen.
    """
    id: int
    type: str # Entweder "analysis" oder "excuse"
    situation: str
    tone: str
    created_at: datetime
    details: dict # Enthält entweder {flag, score, reason} ODER {excuse, apology, tip}

    class Config:
        from_attributes = True