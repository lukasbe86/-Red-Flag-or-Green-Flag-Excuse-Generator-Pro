from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Lädt automatisch die Variable aus der .env
    gemini_api_key: str
    
    # Sucht im backend-Ordner nach der .env Datei
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()