"""SQLAlchemy ORM models for ADMIT HUB."""

from app.models.college import College
from app.models.course import Course
from app.models.prediction import Prediction
from app.models.saved_college import SavedCollege
from app.models.student_profile import StudentProfile
from app.models.user import User

__all__ = [
    "User",
    "StudentProfile",
    "Prediction",
    "College",
    "Course",
    "SavedCollege",
]
