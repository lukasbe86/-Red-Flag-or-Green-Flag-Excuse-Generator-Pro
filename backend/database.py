# backend/database.py
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# 1. Umgebungsvariablen aus der .env-Datei laden (z.B. Datenbank-Zugangsdaten)
load_dotenv()

# 2. Den Connection-String für PostgreSQL auslesen. Falls keiner existiert,
# wird ein lokaler Standard-Fallback genutzt.
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/rfgf_db")

# 3. Die SQLAlchemy-Engine erstellen. Sie verwaltet die echten Verbindungen (Sockets) zur PostgreSQL-Datenbank.
# Da wir das Standard-Paket 'psycopg2' nutzen, läuft die Kommunikation hier synchron.
engine = create_engine(DATABASE_URL)

# 4. Den Session-Factory-Konstruktor definieren. 
# Jedes Mal, wenn wir eine 'SessionLocal()' aufrufen, öffnen wir eine neue Transaktion für Datenbank-Abfragen.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 5. Die deklarative Basisklasse erstellen. 
# Alle unsere Tabellen-Modelle (in models.py) erben von dieser Klasse, damit SQLAlchemy sie automatisch erkennt.
Base = declarative_base()

# 6. Dependency (Abhängigkeit) für die FastAPI-Endpunkte.
# Diese Funktion öffnet für jeden eingehenden HTTP-Request eine eigene Datenbank-Sitzung
# und schließt sie automatisch wieder, sobald der Request fertig verarbeitet wurde (Ressourcen-Schonung).
def get_db():
    db = SessionLocal()
    try:
        yield db  # Stellt die aktive DB-Sitzung dem FastAPI-Endpunkt bereit
    finally:
        db.close()  # Garantiert, dass die Verbindung nach dem Request geschlossen wird