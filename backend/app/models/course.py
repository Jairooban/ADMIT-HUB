"""Course ORM model associated with a College."""

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, utc_now


class Course(Base):
    __tablename__ = "Courses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True, index=True)
    college_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("Colleges.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    degree_level: Mapped[str] = mapped_column(String(50), nullable=False, default="MS")
    duration_months: Mapped[int] = mapped_column(Integer, nullable=False, default=24)
    tuition_fee_usd: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[object] = mapped_column(DateTime, nullable=False, default=utc_now)

    college = relationship("College", back_populates="courses")
