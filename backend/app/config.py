# Datei: app/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    gemini_api_key: str
    
    # DB-Variablen (holen sich die Werte automatisch aus der .env)
    db_user: str = "postgres"
    db_password: str = "geheimes_passwort"
    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str = "rfgf_db"

    @property
    def database_url(self) -> str:
        # Erstellt die fertige Verbindungs-URL für SQLAlchemy
        return f"postgresql://{self.db_user}:{self.db_password}@{self.db_host}:{self.db_port}/{self.db_name}"
    
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()