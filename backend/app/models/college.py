"""College ORM model storing universities and transparent admission criteria."""

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class College(Base):
    __tablename__ = "Colleges"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, unique=True)
    location: Mapped[str] = mapped_column(String(150), nullable=False)
    country: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    website: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    tuition_fee_usd: Mapped[int | None] = mapped_column(Integer, nullable=True)
    tuition_notes: Mapped[str | None] = mapped_column(String(255), nullable=True)
    min_gre: Mapped[int] = mapped_column(Integer, nullable=False)
    min_toefl: Mapped[int] = mapped_column(Integer, nullable=False)
    min_cgpa: Mapped[float] = mapped_column(Float, nullable=False)
    min_university_rating: Mapped[int] = mapped_column(Integer, nullable=False, default=3)
    acceptance_rate: Mapped[float | None] = mapped_column(Float, nullable=True)
    data_source_label: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="Sample Dataset (Admin Editable)",
    )
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        DateTime, nullable=False, default=utc_now, onupdate=utc_now
    )

    courses = relationship(
        "Course",
        back_populates="college",
        cascade="all, delete-orphan",
    )
    saved_by = relationship(
        "SavedCollege",
        back_populates="college",
        cascade="all, delete-orphan",
    )
