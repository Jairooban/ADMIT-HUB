"""SavedCollege ORM model linking a Student to bookmarked Colleges."""

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class SavedCollege(Base):
    __tablename__ = "SavedColleges"
    __table_args__ = (
        UniqueConstraint("student_id", "college_id", name="UQ_SavedColleges_StudentCollege"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    college_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Colleges.id", ondelete="CASCADE"),
        nullable=False,
    )
    notes: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now)

    student = relationship("User", back_populates="saved_colleges")
    college = relationship("College", back_populates="saved_by")
