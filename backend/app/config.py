from dataclasses import dataclass
import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent

load_dotenv(BACKEND_DIR / ".env")
load_dotenv(ROOT_DIR / ".env")

DEFAULT_DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/todo_class101"
DEFAULT_CORS_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"


def normalize_database_url(url: str) -> str:
    """Normalize postgres/postgresql URLs to use the psycopg v3 SQLAlchemy driver."""
    cleaned = url.strip()
    if cleaned.startswith("postgres://"):
        return "postgresql+psycopg://" + cleaned[len("postgres://") :]
    if cleaned.startswith("postgresql://"):
        return "postgresql+psycopg://" + cleaned[len("postgresql://") :]
    return cleaned


def parse_cors_origins(raw: str) -> list[str]:
    """Parse a comma-separated list of allowed CORS origins."""
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass(frozen=True)
class Settings:
    """Application runtime settings loaded from environment variables."""

    database_url: str
    cors_origins: list[str]
    seed_sample_data: bool


def load_settings() -> Settings:
    """Build settings from the current process environment."""
    raw_db_url = os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)
    raw_cors = os.getenv("CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
    raw_seed = os.getenv("SEED_SAMPLE_DATA", "true").strip().lower()
    return Settings(
        database_url=normalize_database_url(raw_db_url),
        cors_origins=parse_cors_origins(raw_cors),
        seed_sample_data=raw_seed in ("true", "1", "yes"),
    )


settings = load_settings()
