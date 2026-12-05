"""StudentProfile ORM model storing academic metrics aligned with the Graduate Admission dataset."""

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class StudentProfile(Base):
    __tablename__ = "StudentProfiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    gre_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    toefl_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    university_rating: Mapped[int | None] = mapped_column(Integer, nullable=True)
    sop: Mapped[float | None] = mapped_column(Float, nullable=True)
    lor: Mapped[float | None] = mapped_column(Float, nullable=True)
    cgpa: Mapped[float | None] = mapped_column(Float, nullable=True)
    research: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    target_degree: Mapped[str | None] = mapped_column(String(100), nullable=True)
    preferred_country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    bio: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        DateTime, nullable=False, default=utc_now, onupdate=utc_now
    )

    user = relationship("User", back_populates="profile")
