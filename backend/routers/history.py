from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.database import get_db
from models import FlagAnalysis, Excuse  # Direkt aus der __init__.py
from routers.auth import get_current_user  # Holt den eingeloggten User

router = APIRouter()

@router.get("/")
def get_history(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    # Wenn kein User eingeloggt ist, leere Listen zurückgeben oder Fehler werfen
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Du musst eingeloggt sein, um deine Historie zu sehen."
        )
    
    # Datenbank nach den Einträgen des spezifischen Users filtern
    user_flags = db.query(FlagAnalysis).filter(FlagAnalysis.user_id == current_user.id).all()
    user_excuses = db.query(Excuse).filter(Excuse.user_id == current_user.id).all()
    
    return {
        "user_email": current_user.email,
        "red_flags": user_flags,
        "excuses": user_excuses
    }


@router.delete("/{category}/{item_id}")
def delete_history_item(category: str, item_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    if not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Nicht autorisiert.")
    
    # Unterscheiden, ob eine Ausrede oder eine Flag-Analyse gelöscht werden soll
    if category == "flag":
        item = db.query(FlagAnalysis).filter(FlagAnalysis.id == item_id, FlagAnalysis.user_id == current_user.id).first()
    elif category == "excuse":
        item = db.query(Excuse).filter(Excuse.id == item_id, Excuse.user_id == current_user.id).first()
    else:
        raise HTTPException(status_code=400, detail="Ungültige Kategorie. Nutze 'flag' oder 'excuse'.")

    if not item:
        raise HTTPException(status_code=404, detail="Eintrag nicht gefunden oder keine Berechtigung.")
    
    db.delete(item)
    db.commit()
    
    return {"message": f"Eintrag aus {category} erfolgreich gelöscht."}