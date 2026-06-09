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

# Hilfsfunktion für Endpunkte (liefert DB-Session und schließt sie danach)
def get_db():
    try:
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()
    except Exception:
        yield None