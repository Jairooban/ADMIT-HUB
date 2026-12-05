"""Application configuration loaded from environment variables."""

from functools import lru_cache
import os
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
_DEFAULT_DB_URL = (
    "sqlite:////tmp/admit_hub.db" if os.environ.get("VERCEL") else "sqlite:///./admit_hub.db"
)


class Settings(BaseSettings):
    """Centralized settings sourced from .env or environment variables."""

    APP_NAME: str = "ADMIT HUB API"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    SECRET_KEY: str = "insecure-dev-fallback-override-in-env"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    ACCESS_TOKEN_REMEMBER_ME_MINUTES: int = 10080

    CORS_ORIGINS: str = "http://localhost:4200"
    DATABASE_URL: str = _DEFAULT_DB_URL

    DATASET_PATH: str = "datasets/Admission_Predict_Ver1.1.csv"
    MODEL_PATH: str = "saved_models/admission_linear_regression.joblib"
    MODEL_METADATA_PATH: str = "saved_models/model_metadata.json"

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    def resolve_path(self, relative_or_abs: str) -> Path:
        path = Path(relative_or_abs)
        if path.is_absolute():
            return path
        return BACKEND_DIR / path


@lru_cache
def get_settings() -> Settings:
    return Settings()
