# Datei: app/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from core.config import settings

# Verbindungspool erstellen
engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)

# Fabrik für Datenbank-Sitzungen
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Basisklasse für die DB-Modelle
Base = declarative_base()

# Hilfsfunktion für Endpunkte (liefert DB-Session und schließt sie danach).
# Wichtig: pro Aufruf darf nur EIN yield passieren. Wenn der yield-Block
# eine Exception wirft (z. B. eine HTTPException vom Endpoint), throw't
# FastAPI sie in den Generator zurück — ein zweites yield danach wäre
# illegal und würde "generator didn't stop after throw()" auslösen, was
# als 500 statt der eigentlichen Exception beim Client landet.
def get_db():
    db = None
    try:
        db = SessionLocal()
    except Exception:
        pass  # DB-Verbindung nicht erstellbar → Endpoints kriegen None und können defensiv reagieren
    try:
        yield db
    finally:
        if db is not None:
            try:
                db.close()
            except Exception:
                pass