"""Administrator dashboard, user management, and platform analytics endpoints."""

from collections import Counter
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.deps import require_admin
from app.database.session import get_db
from app.ml.predictor import get_predictor
from app.models.college import College
from app.models.prediction import Prediction
from app.models.saved_college import SavedCollege
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.admin import AdminDashboardResponse, AdminStatisticsResponse, AdminUserItem
from app.services.profile_service import compute_profile_completion

router = APIRouter(prefix="/api/admin", tags=["Administration"])


def _build_user_item(user: User, db: Session) -> AdminUserItem:
    _, is_complete = compute_profile_completion(user.profile)
    pred_count = db.query(Prediction).filter(Prediction.student_id == user.id).count()
    saved_count = db.query(SavedCollege).filter(SavedCollege.student_id == user.id).count()
    return AdminUserItem(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        is_active=user.is_active,
        profile_complete=is_complete,
        predictions_count=pred_count,
        saved_colleges_count=saved_count,
        created_at=user.created_at,
    )


@router.get("/dashboard", response_model=AdminDashboardResponse)
def get_admin_dashboard(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminDashboardResponse:
    """Return high-level platform KPIs and recent users (Administrator only)."""
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == "student").count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_predictions = db.query(Prediction).count()
    total_colleges = db.query(College).count()
    verified_colleges = db.query(College).filter(College.is_verified.is_(True)).count()
    total_saved = db.query(SavedCollege).count()

    avg_prob = db.query(func.avg(Prediction.predicted_probability)).scalar()
    recent_users = (
        db.query(User)
        .options(joinedload(User.profile))
        .order_by(User.created_at.desc())
        .limit(8)
        .all()
    )

    return AdminDashboardResponse(
        total_users=total_users,
        total_students=total_students,
        total_admins=total_admins,
        total_predictions=total_predictions,
        total_colleges=total_colleges,
        verified_colleges_count=verified_colleges,
        total_saved_colleges=total_saved,
        average_predicted_probability=round(float(avg_prob), 4) if avg_prob is not None else None,
        recent_users=[_build_user_item(u, db) for u in recent_users],
    )


@router.get("/users", response_model=List[AdminUserItem])
def list_users(
    role: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> List[AdminUserItem]:
    """List registered users and students with profile/prediction counts (Administrator only)."""
    query = db.query(User).options(joinedload(User.profile))
    if role:
        query = query.filter(User.role == role)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter((User.full_name.ilike(term)) | (User.email.ilike(term)))

    users = query.order_by(User.created_at.desc()).all()
    return [_build_user_item(u, db) for u in users]


@router.patch("/users/{user_id}/status")
def toggle_user_active_status(
    user_id: int,
    is_active: bool = Query(...),
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict:
    """Activate or deactivate a student/user account (Administrator only)."""
    if user_id == current_admin.id and not is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own active account.",
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    user.is_active = is_active
    db.commit()
    return {"id": user.id, "is_active": user.is_active}


@router.get("/statistics", response_model=AdminStatisticsResponse)
def get_platform_statistics(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> AdminStatisticsResponse:
    """Return real platform analytics and ML model evaluation metrics (Administrator only)."""
    predictions = db.query(Prediction).order_by(Prediction.created_at.asc()).all()
    chance_counts = Counter(p.chance_category for p in predictions)

    daily_counts: Counter = Counter()
    for p in predictions:
        day_str = p.created_at.strftime("%Y-%m-%d")
        daily_counts[day_str] += 1
    daily_predictions = [{"date": d, "count": c} for d, c in sorted(daily_counts.items())]

    colleges = db.query(College).all()
    country_counts = Counter(c.country for c in colleges)

    saved_counts = (
        db.query(College.name, func.count(SavedCollege.id).label("saves"))
        .join(SavedCollege, SavedCollege.college_id == College.id)
        .group_by(College.id, College.name)
        .order_by(func.count(SavedCollege.id).desc())
        .limit(6)
        .all()
    )
    top_saved = [{"name": row[0], "saves": int(row[1])} for row in saved_counts]

    avg_gre = db.query(func.avg(StudentProfile.gre_score)).scalar()
    avg_toefl = db.query(func.avg(StudentProfile.toefl_score)).scalar()
    avg_cgpa = db.query(func.avg(StudentProfile.cgpa)).scalar()

    predictor = get_predictor()
    metrics = predictor.metadata.get("metrics", {})

    return AdminStatisticsResponse(
        chance_distribution=dict(chance_counts),
        colleges_by_country=dict(country_counts),
        daily_predictions=daily_predictions,
        top_saved_colleges=top_saved,
        average_student_scores={
            "gre_score": round(float(avg_gre), 1) if avg_gre is not None else None,
            "toefl_score": round(float(avg_toefl), 1) if avg_toefl is not None else None,
            "cgpa": round(float(avg_cgpa), 2) if avg_cgpa is not None else None,
        },
        ml_metrics={k: float(v) for k, v in metrics.items()},
    )
