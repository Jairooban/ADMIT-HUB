"""User ORM model supporting Student and Administrator roles."""

from sqlalchemy import Boolean, DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class User(Base):
    __tablename__ = "Users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, default="student", index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        DateTime, nullable=False, default=utc_now, onupdate=utc_now
    )

    profile = relationship(
        "StudentProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    predictions = relationship(
        "Prediction",
        back_populates="student",
        cascade="all, delete-orphan",
        order_by="desc(Prediction.created_at)",
    )
    saved_colleges = relationship(
        "SavedCollege",
        back_populates="student",
        cascade="all, delete-orphan",
    )
