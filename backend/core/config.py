from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Multi-Key Support (kommasepariert: "key1,key2,key3,..."). Wenn leer,
    # werden die einzelnen PRIMARY/SECONDARY weiterhin als Fallback genutzt.
    GEMINI_API_KEYS: str = ""

    # Backward-Compat: einzelne Keys (jetzt mit Default leer, damit das Backend
    # auch dann startet, wenn nur GEMINI_API_KEYS gesetzt ist).
    GEMINI_API_KEY_PRIMARY: str = ""
    GEMINI_API_KEY_SECONDARY: str = ""

    DATABASE_URL: str = "postgresql://user:password@localhost:5432/redflag"
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    class Config:
        env_file = ".env"
        extra = "ignore"

    @property
    def gemini_keys_list(self) -> list[str]:
        """Alle verfuegbaren Gemini-Keys aus den moeglichen Quellen,
        dedupliziert und in Reihenfolge: erst Multi-Key-Liste, dann
        die einzelnen PRIMARY/SECONDARY als Fallback."""
        all_keys: list[str] = []

        if self.GEMINI_API_KEYS:
            all_keys.extend(k.strip() for k in self.GEMINI_API_KEYS.split(","))

        if self.GEMINI_API_KEY_PRIMARY:
            all_keys.append(self.GEMINI_API_KEY_PRIMARY)
        if self.GEMINI_API_KEY_SECONDARY:
            all_keys.append(self.GEMINI_API_KEY_SECONDARY)

        # Dedup ohne Reihenfolge zu verlieren
        seen: set[str] = set()
        return [k for k in all_keys if k and not (k in seen or seen.add(k))]


settings = Settings()
