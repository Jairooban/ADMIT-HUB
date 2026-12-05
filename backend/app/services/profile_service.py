"""Student academic profile completion and conversion services."""

from typing import Optional

from app.models.student_profile import StudentProfile
from app.schemas.student import AcademicProfileResponse

CORE_PROFILE_FIELDS = (
    "gre_score",
    "toefl_score",
    "university_rating",
    "sop",
    "lor",
    "cgpa",
    "research",
)


def compute_profile_completion(profile: Optional[StudentProfile]) -> tuple[int, bool]:
    """Compute percentage of the 7 ML academic fields filled on the profile."""
    if not profile:
        return 0, False
    filled = sum(1 for field in CORE_PROFILE_FIELDS if getattr(profile, field) is not None)
    pct = int(round((filled / len(CORE_PROFILE_FIELDS)) * 100))
    return pct, filled == len(CORE_PROFILE_FIELDS)


def build_profile_response(user_id: int, profile: Optional[StudentProfile]) -> AcademicProfileResponse:
    """Convert StudentProfile ORM row (or None) into AcademicProfileResponse."""
    pct, is_complete = compute_profile_completion(profile)
    if not profile:
        return AcademicProfileResponse(
            user_id=user_id,
            completion_percentage=0,
            is_complete=False,
        )
    return AcademicProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        gre_score=profile.gre_score,
        toefl_score=profile.toefl_score,
        university_rating=profile.university_rating,
        sop=profile.sop,
        lor=profile.lor,
        cgpa=profile.cgpa,
        research=profile.research,
        target_degree=profile.target_degree,
        preferred_country=profile.preferred_country,
        bio=profile.bio,
        completion_percentage=pct,
        is_complete=is_complete,
        updated_at=profile.updated_at,
    )
