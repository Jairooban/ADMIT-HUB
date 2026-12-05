"""Student academic profile and personalized dashboard endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_student
from app.database.session import get_db
from app.ml.predictor import get_predictor
from app.models.prediction import Prediction
from app.models.saved_college import SavedCollege
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.student import (
    AcademicProfileResponse,
    AcademicProfileUpdate,
    PredictionTrendPoint,
    StudentDashboardResponse,
)
from app.services.profile_service import build_profile_response, compute_profile_completion

router = APIRouter(prefix="/api/students", tags=["Students"])


@router.get("/profile", response_model=AcademicProfileResponse)
def get_student_profile(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> AcademicProfileResponse:
    """Retrieve the authenticated student's saved academic profile."""
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    return build_profile_response(current_user.id, profile)


@router.put("/profile", response_model=AcademicProfileResponse)
def update_student_profile(
    payload: AcademicProfileUpdate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> AcademicProfileResponse:
    """Create or update the authenticated student's academic profile in SQL Server."""
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    profile.gre_score = payload.gre_score
    profile.toefl_score = payload.toefl_score
    profile.university_rating = payload.university_rating
    profile.sop = payload.sop
    profile.lor = payload.lor
    profile.cgpa = payload.cgpa
    profile.research = payload.research
    profile.target_degree = payload.target_degree.strip() if payload.target_degree else None
    profile.preferred_country = payload.preferred_country.strip() if payload.preferred_country else None
    profile.bio = payload.bio.strip() if payload.bio else None

    db.commit()
    db.refresh(profile)
    return build_profile_response(current_user.id, profile)


@router.get("/dashboard", response_model=StudentDashboardResponse)
def get_student_dashboard(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> StudentDashboardResponse:
    """Return personalized student dashboard data backed by database queries and dataset averages."""
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    profile_resp = build_profile_response(current_user.id, profile)
    pct, is_complete = compute_profile_completion(profile)

    predictions = (
        db.query(Prediction)
        .filter(Prediction.student_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )
    total_predictions = len(predictions)
    latest_pred = predictions[0] if predictions else None

    saved_count = (
        db.query(SavedCollege).filter(SavedCollege.student_id == current_user.id).count()
    )

    # Chronological trend points (last 10 predictions)
    trend = [
        PredictionTrendPoint(
            id=p.id,
            predicted_probability=p.predicted_probability,
            chance_category=p.chance_category,
            created_at=p.created_at,
        )
        for p in reversed(predictions[:10])
    ]

    predictor = get_predictor()
    stats = predictor.metadata.get("dataset_inspection", {}).get("feature_stats", {})
    dataset_averages = {
        "gre_score": stats.get("GRE Score", {}).get("mean", 316.5),
        "toefl_score": stats.get("TOEFL Score", {}).get("mean", 107.2),
        "university_rating": stats.get("University Rating", {}).get("mean", 3.1),
        "sop": stats.get("SOP", {}).get("mean", 3.4),
        "lor": stats.get("LOR", {}).get("mean", 3.5),
        "cgpa": stats.get("CGPA", {}).get("mean", 8.58),
    }

    return StudentDashboardResponse(
        student_name=current_user.full_name,
        student_email=current_user.email,
        profile_completion_percentage=pct,
        is_profile_complete=is_complete,
        latest_predicted_probability=latest_pred.predicted_probability if latest_pred else None,
        latest_chance_category=latest_pred.chance_category if latest_pred else None,
        total_predictions=total_predictions,
        saved_colleges_count=saved_count,
        profile=profile_resp,
        prediction_history_chart=trend,
        dataset_averages=dataset_averages,
    )
