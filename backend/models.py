# backend/models.py
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    """
    Repräsentiert die 'users'-Tabelle in der PostgreSQL-Datenbank.
    Wird für das JWT-Authentifizierungssystem und das Laden der History benötigt.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False) # Gespeichert als sicherer Bcrypt-Hash, niemals im Klartext!
    created_at = Column(DateTime(timezone=True), server_default=func.now()) # Automatischer Zeitstempel der Registrierung

    # SQLAlchemy-Beziehungen (Virtuelle Verknüpfungen für einfacheren Code im Backend):
    # cascade="all, delete-orphan" sorgt dafür, dass die History gelöscht wird, wenn ein User gelöscht wird.
    analyses = relationship("Analysis", back_populates="user", cascade="all, delete-orphan")
    excuses = relationship("Excuse", back_populates="user", cascade="all, delete-orphan")


class Analysis(Base):
    """
    Repräsentiert die 'analyses'-Tabelle (Red Flag / Green Flag).
    Speichert die Eingabe des Nutzers sowie das strukturierte KI-Urteil von Gemini.
    """
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    # user_id ist 'nullable=True', damit die App auch ohne vorherigen Login (anonym) genutzt werden kann.
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    
    # Eingabedaten aus Marinas 'HomePage.jsx'
    situation = Column(Text, nullable=False) # Die beschriebene Situation (max 1000 Zeichen)
    tone = Column(String, nullable=False)      # Gewählter Tonfall (direkt, emotional, formell, humorvoll)
    
    # Generierte KI-Antwort-Felder für Marinas 'ResultPage.jsx'
    flag = Column(String, nullable=False)    # Das KI-Urteil: Entweder "red" oder "green"
    score = Column(Integer, nullable=False)  # Die Bewertung von 1 bis 10 für die Punkte-Pillen (Score dots)
    reason = Column(Text, nullable=False)    # Die ausführliche Begründung der KI für das Textfeld

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Verknüpfung zurück zum User-Modell
    user = relationship("User", back_populates="analyses")


class Excuse(Base):
    """
    Repräsentiert die 'excuses'-Tabelle (Excuse Generator Pro).
    Speichert erstellte Ausreden, die über die Standalone-Seite oder direkt aus einem Red-Flag-Ergebnis generiert wurden.
    """
    __tablename__ = "excuses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    
    # Eingabedaten aus Marinas 'ExcusePage.jsx' / 'ResultPage.jsx'
    situation = Column(Text, nullable=False)
    tone = Column(String, nullable=False)
    target = Column(String, nullable=False) # Empfänger (partner, boss, friend, family)
    
    # Generierte KI-Antwort-Felder für Marinas 'ExcuseResultPage.jsx'
    excuse = Column(Text, nullable=False)   # Die eigentliche Ausrede (zum Kopieren)
    apology = Column(Text, nullable=False)  # Die ehrliche, aufrichtige Version in Anführungszeichen
    tip = Column(Text, nullable=False)      # Der smarte KI-Tipp, warum die Ausrede funktioniert

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Verknüpfung zurück zum User-Modell
    user = relationship("User", back_populates="excuses")