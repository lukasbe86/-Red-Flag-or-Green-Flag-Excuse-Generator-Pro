# Datei: backend/models/__init__.py
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from core.database import Base  

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Verknüpfungen zu den Einträgen
    analyses = relationship("FlagAnalysis", back_populates="user")
    excuses = relationship("Excuse", back_populates="user")


class FlagAnalysis(Base):
    __tablename__ = "flag_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # True erlaubt anonyme Nutzung
    situation = Column(String(1000), nullable=False)
    tone = Column(String(50), nullable=False)
    flag = Column(String(10), nullable=False)  # 'red' oder 'green'
    score = Column(Integer, nullable=False)
    reason = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="analyses")


class Excuse(Base):
    __tablename__ = "excuses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    situation = Column(String(1000), nullable=False)
    tone = Column(String(50), nullable=False)
    target = Column(String(50), nullable=False)  # z.B. Chef, Partner
    excuse = Column(String, nullable=False)      # Die Ausrede
    apology = Column(String, nullable=False)     # Die Wahrheit
    tip = Column(String, nullable=False)         # KI-Tipp
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="excuses")