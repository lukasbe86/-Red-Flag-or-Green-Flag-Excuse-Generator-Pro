from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
import jwt
from datetime import datetime, timedelta
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer

# Importe aus bestehender Projektstruktur
from core.config import settings
from core.database import get_db
from models import User  # <-- Importiert direkt aus der __init__.py!

router = APIRouter()

SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)

# Pydantic Schemas
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# --- Hilfsfunktionen für Passwörter und Tokens ---
def hash_password(password: str) -> str:
    return pwd_context.hash(str(password))

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# --- WICHTIG: Funktion, um den aktuell eingeloggten User zu ermitteln ---
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    if not token or db is None:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("user_id")
        if user_id is None:
            return None
        user = db.query(User).filter(User.id == user_id).first()
        return user
    except Exception:
        return None

# --- API Endpunkte ---

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    if db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Datenbank nicht erreichbar. Bitte später versuchen."
        )
    try:
        existing_user = db.query(User).filter(User.email == body.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Diese E-Mail-Adresse ist bereits registriert."
            )
        new_user = User(
            email=body.email,
            hashed_password=hash_password(body.password)
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return {"message": "Registrierung erfolgreich!", "user_id": new_user.id}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Register-Fehler: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Registrierung fehlgeschlagen. Datenbank nicht erreichbar."
        )


@router.post("/login")
def login(body: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    if db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Datenbank nicht erreichbar. Bitte später versuchen."
        )
    try:
        user = db.query(User).filter(User.email == body.username).first()
        if not user or not verify_password(body.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Ungültige E-Mail-Adresse oder Passwort."
            )
        access_token = create_access_token(data={"sub": user.email, "user_id": user.id})
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "message": "Erfolgreich eingeloggt!"
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login-Fehler: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Login fehlgeschlagen. Datenbank nicht erreichbar."
        )