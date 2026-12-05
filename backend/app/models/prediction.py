"""Prediction ORM model storing ML admission prediction records."""

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class Prediction(Base):
    __tablename__ = "Predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    gre_score: Mapped[int] = mapped_column(Integer, nullable=False)
    toefl_score: Mapped[int] = mapped_column(Integer, nullable=False)
    university_rating: Mapped[int] = mapped_column(Integer, nullable=False)
    sop: Mapped[float] = mapped_column(Float, nullable=False)
    lor: Mapped[float] = mapped_column(Float, nullable=False)
    cgpa: Mapped[float] = mapped_column(Float, nullable=False)
    research: Mapped[bool] = mapped_column(Boolean, nullable=False)
    predicted_probability: Mapped[float] = mapped_column(Float, nullable=False)
    chance_category: Mapped[str] = mapped_column(String(50), nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    recommendations_text: Mapped[str] = mapped_column(Text, nullable=False)
    model_version: Mapped[str] = mapped_column(String(50), nullable=False, default="1.0.0")
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now, index=True)

    student = relationship("User", back_populates="predictions")
