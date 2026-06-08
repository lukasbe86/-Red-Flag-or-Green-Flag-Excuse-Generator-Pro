from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GEMINI_API_KEY_PRIMARY: str
    GEMINI_API_KEY_SECONDARY: str
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/redflag"
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    class Config:
        env_file = ".env"
        extra = "ignore" 

settings = Settings()