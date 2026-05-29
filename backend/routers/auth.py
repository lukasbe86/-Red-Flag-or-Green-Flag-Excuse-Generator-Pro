from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

# TODO (Person 3 – Auth): Register + Login implementieren
# Benötigt: JWT, bcrypt, PostgreSQL User-Tabelle

class RegisterRequest(BaseModel):
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register")
def register(body: RegisterRequest):
    # TODO: User in DB speichern, Passwort hashen
    return {"message": "TODO: register"}

@router.post("/login")
def login(body: LoginRequest):
    # TODO: User prüfen, JWT zurückgeben
    return {"message": "TODO: login", "access_token": "placeholder"}
