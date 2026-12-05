"""Database initialization helpers."""

from app.database.base import Base
from app.database.session import engine
from app.models import College, Course, Prediction, SavedCollege, StudentProfile, User  # noqa: F401


def init_db() -> None:
    """Create all database tables defined on Base metadata if they do not exist."""
    Base.metadata.create_all(bind=engine)
