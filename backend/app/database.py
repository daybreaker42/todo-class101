from collections.abc import Generator
import time
from typing import Any

from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def _build_engine_kwargs(database_url: str) -> dict[str, Any]:
    kwargs: dict[str, Any] = {}
    if database_url.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
        if database_url in ("sqlite://", "sqlite:///:memory:"):
            kwargs["poolclass"] = StaticPool
    else:
        kwargs["pool_pre_ping"] = True
    return kwargs


engine = create_engine(settings.database_url, **_build_engine_kwargs(settings.database_url))
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

SAMPLE_TODOS: list[dict[str, Any]] = [
    {"title": "GitHub에서 프로젝트 가져오기", "completed": True},
    {"title": "VS Code에서 프로젝트 실행하기", "completed": False},
    {"title": "AI Agent로 기능 추가하기", "completed": False},
    {"title": "변경 사항 GitHub에 공유하기", "completed": False},
]


def get_db() -> Generator[Session, None, None]:
    """Provide a transactional SQLAlchemy database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def seed_initial_todos(db: Session) -> None:
    """Insert initial lecture sample todos if the todos table is empty."""
    from app.models import Todo

    if db.query(Todo).count() > 0:
        return

    for item in SAMPLE_TODOS:
        db.add(Todo(title=item["title"], completed=item["completed"]))
    db.commit()


def init_db(retries: int = 5, delay_seconds: float = 1.0) -> None:
    """Create database tables with retry logic and optionally seed sample todos."""
    import app.models  # noqa: F401 - ensures Todo model is registered on Base.metadata

    for attempt in range(1, retries + 1):
        try:
            Base.metadata.create_all(bind=engine)
            break
        except OperationalError:
            if attempt == retries:
                raise
            time.sleep(delay_seconds)

    if settings.seed_sample_data:
        db = SessionLocal()
        try:
            seed_initial_todos(db)
        finally:
            db.close()
