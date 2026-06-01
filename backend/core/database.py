# Datei: app/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from core.config import settings

# Verbindungspool erstellen
engine = create_engine(settings.database_url)

# Fabrik für Datenbank-Sitzungen
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Basisklasse für die DB-Modelle
Base = declarative_base()

# Hilfsfunktion für Endpunkte (liefert DB-Session und schließt sie danach)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()