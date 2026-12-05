"""College catalog, recommendations, comparison, and admin management endpoints."""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_optional_user, require_admin, require_student
from app.database.session import get_db
from app.models.college import College
from app.models.course import Course
from app.models.prediction import Prediction
from app.models.saved_college import SavedCollege
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.college import (
    CollegeCreate,
    CollegeListResponse,
    CollegeRecommendationItem,
    CollegeResponse,
    CollegeUpdate,
    CompareCollegeItem,
    CompareCollegesRequest,
    CompareCollegesResponse,
    CourseResponse,
    RecommendationsResponse,
)
from app.services.profile_service import compute_profile_completion
from app.services.recommendation_service import compute_college_match

router = APIRouter(prefix="/api/colleges", tags=["Colleges"])


def _to_college_response(college: College, saved_ids: set[int]) -> CollegeResponse:
    return CollegeResponse(
        id=college.id,
        name=college.name,
        location=college.location,
        country=college.country,
        website=college.website,
        description=college.description,
        tuition_fee_usd=college.tuition_fee_usd,
        tuition_notes=college.tuition_notes,
        min_gre=college.min_gre,
        min_toefl=college.min_toefl,
        min_cgpa=college.min_cgpa,
        min_university_rating=college.min_university_rating,
        acceptance_rate=college.acceptance_rate,
        data_source_label=college.data_source_label,
        is_verified=college.is_verified,
        courses=[CourseResponse.model_validate(c) for c in college.courses],
        is_saved=college.id in saved_ids,
        created_at=college.created_at,
        updated_at=college.updated_at,
    )


def _get_saved_college_ids(db: Session, user: Optional[User]) -> set[int]:
    if not user:
        return set()
    rows = db.query(SavedCollege.college_id).filter(SavedCollege.student_id == user.id).all()
    return {r[0] for r in rows}


@router.get("", response_model=CollegeListResponse)
def list_colleges(
    search: Optional[str] = Query(default=None, max_length=120),
    country: Optional[str] = Query(default=None, max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CollegeListResponse:
    """List colleges with optional search, country filter, and pagination."""
    query = db.query(College).options(joinedload(College.courses))
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                College.name.ilike(term),
                College.location.ilike(term),
                College.country.ilike(term),
            )
        )
    if country:
        query = query.filter(College.country.ilike(country.strip()))

    total = query.count()
    colleges = (
        query.order_by(College.name.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    saved_ids = _get_saved_college_ids(db, current_user)
    return CollegeListResponse(
        items=[_to_college_response(c, saved_ids) for c in colleges],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/recommendations", response_model=RecommendationsResponse)
def get_college_recommendations(
    gre_score: Optional[int] = Query(default=None, ge=260, le=340),
    toefl_score: Optional[int] = Query(default=None, ge=0, le=120),
    cgpa: Optional[float] = Query(default=None, ge=0.0, le=10.0),
    university_rating: Optional[int] = Query(default=None, ge=1, le=5),
    predicted_probability: Optional[float] = Query(default=None, ge=0.0, le=1.0),
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> RecommendationsResponse:
    """
    Recommend colleges categorized into Ambitious, Target, and Safer Options
    using explicit academic metrics or the student's saved profile.
    """
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    _, is_complete = compute_profile_completion(profile)

    use_gre = gre_score if gre_score is not None else (profile.gre_score if profile else None)
    use_toefl = toefl_score if toefl_score is not None else (profile.toefl_score if profile else None)
    use_cgpa = cgpa if cgpa is not None else (profile.cgpa if profile else None)
    use_rating = (
        university_rating
        if university_rating is not None
        else (profile.university_rating if profile else None)
    )

    if use_gre is None or use_toefl is None or use_cgpa is None or use_rating is None:
        return RecommendationsResponse(
            has_profile=False,
            profile_used=None,
            predicted_probability=None,
            ambitious=[],
            target=[],
            safer=[],
        )

    prob = predicted_probability
    if prob is None:
        latest_pred = (
            db.query(Prediction)
            .filter(Prediction.student_id == current_user.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )
        if latest_pred:
            prob = latest_pred.predicted_probability

    colleges = db.query(College).options(joinedload(College.courses)).order_by(College.name.asc()).all()
    saved_ids = _get_saved_college_ids(db, current_user)

    ambitious: List[CollegeRecommendationItem] = []
    target: List[CollegeRecommendationItem] = []
    safer: List[CollegeRecommendationItem] = []

    for college in colleges:
        score, category, summary, gaps = compute_college_match(
            college=college,
            gre_score=use_gre,
            toefl_score=use_toefl,
            cgpa=use_cgpa,
            university_rating=use_rating,
            predicted_probability=prob,
        )
        item = CollegeRecommendationItem(
            college=_to_college_response(college, saved_ids),
            matching_score=score,
            recommendation_category=category,
            compatibility_summary=summary,
            requirement_gaps=gaps,
        )
        if category == "Ambitious Colleges":
            ambitious.append(item)
        elif category == "Target Colleges":
            target.append(item)
        else:
            safer.append(item)

    ambitious.sort(key=lambda x: x.matching_score, reverse=True)
    target.sort(key=lambda x: x.matching_score, reverse=True)
    safer.sort(key=lambda x: x.matching_score, reverse=True)

    return RecommendationsResponse(
        has_profile=True if (is_complete or gre_score is not None) else False,
        profile_used={
            "gre_score": use_gre,
            "toefl_score": use_toefl,
            "cgpa": use_cgpa,
            "university_rating": use_rating,
        },
        predicted_probability=prob,
        ambitious=ambitious,
        target=target,
        safer=safer,
    )


@router.post("/compare", response_model=CompareCollegesResponse)
def compare_colleges(
    payload: CompareCollegesRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> CompareCollegesResponse:
    """Compare 2 to 5 selected colleges side-by-side against the student's profile."""
    unique_ids = list(dict.fromkeys(payload.college_ids))
    if len(unique_ids) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select at least 2 distinct colleges to compare.",
        )

    colleges = (
        db.query(College)
        .options(joinedload(College.courses))
        .filter(College.id.in_(unique_ids))
        .all()
    )
    college_map = {c.id: c for c in colleges}
    ordered_colleges = [college_map[cid] for cid in unique_ids if cid in college_map]

    if len(ordered_colleges) < 2:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Could not find at least 2 of the requested colleges.",
        )

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    _, is_complete = compute_profile_completion(profile)
    saved_ids = _get_saved_college_ids(db, current_user)

    items: List[CompareCollegeItem] = []
    for college in ordered_colleges:
        if profile and is_complete and profile.gre_score is not None and profile.toefl_score is not None and profile.cgpa is not None and profile.university_rating is not None:
            score, category, summary, _ = compute_college_match(
                college=college,
                gre_score=profile.gre_score,
                toefl_score=profile.toefl_score,
                cgpa=profile.cgpa,
                university_rating=profile.university_rating,
            )
            items.append(
                CompareCollegeItem(
                    college=_to_college_response(college, saved_ids),
                    matching_score=score,
                    recommendation_category=category,
                    gre_difference=profile.gre_score - college.min_gre,
                    toefl_difference=profile.toefl_score - college.min_toefl,
                    cgpa_difference=round(profile.cgpa - college.min_cgpa, 2),
                    compatibility_summary=summary,
                )
            )
        else:
            items.append(
                CompareCollegeItem(
                    college=_to_college_response(college, saved_ids),
                    compatibility_summary="Complete your academic profile to calculate personalized compatibility.",
                )
            )

    return CompareCollegesResponse(
        has_student_profile=is_complete,
        colleges=items,
    )


@router.get("/{college_id}", response_model=CollegeResponse)
def get_college_detail(
    college_id: int,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> CollegeResponse:
    """Retrieve detailed information for a single college including its courses."""
    college = (
        db.query(College)
        .options(joinedload(College.courses))
        .filter(College.id == college_id)
        .first()
    )
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="College not found.",
        )
    saved_ids = _get_saved_college_ids(db, current_user)
    return _to_college_response(college, saved_ids)


@router.post("", response_model=CollegeResponse, status_code=status.HTTP_201_CREATED)
def create_college(
    payload: CollegeCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CollegeResponse:
    """Create a new college record and associated courses (Administrator only)."""
    existing = db.query(College).filter(College.name == payload.name.strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A college with this name already exists.",
        )

    college = College(
        name=payload.name.strip(),
        location=payload.location.strip(),
        country=payload.country.strip(),
        website=payload.website.strip(),
        description=payload.description,
        tuition_fee_usd=payload.tuition_fee_usd,
        tuition_notes=payload.tuition_notes,
        min_gre=payload.min_gre,
        min_toefl=payload.min_toefl,
        min_cgpa=payload.min_cgpa,
        min_university_rating=payload.min_university_rating,
        acceptance_rate=payload.acceptance_rate,
        data_source_label=payload.data_source_label,
        is_verified=payload.is_verified,
    )
    for course in payload.courses:
        college.courses.append(
            Course(
                name=course.name.strip(),
                degree_level=course.degree_level.strip(),
                duration_months=course.duration_months,
                tuition_fee_usd=course.tuition_fee_usd,
            )
        )
    db.add(college)
    db.commit()
    db.refresh(college)
    return _to_college_response(college, set())


@router.put("/{college_id}", response_model=CollegeResponse)
def update_college(
    college_id: int,
    payload: CollegeUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> CollegeResponse:
    """Update an existing college record (Administrator only)."""
    college = (
        db.query(College)
        .options(joinedload(College.courses))
        .filter(College.id == college_id)
        .first()
    )
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="College not found.",
        )

    update_data = payload.model_dump(exclude_unset=True, exclude={"courses"})
    if "name" in update_data and update_data["name"]:
        duplicate = (
            db.query(College)
            .filter(College.name == update_data["name"].strip(), College.id != college_id)
            .first()
        )
        if duplicate:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another college with this name already exists.",
            )

    for key, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(college, key, value)

    if payload.courses is not None:
        college.courses.clear()
        for c in payload.courses:
            college.courses.append(
                Course(
                    name=c.name.strip(),
                    degree_level=c.degree_level.strip(),
                    duration_months=c.duration_months,
                    tuition_fee_usd=c.tuition_fee_usd,
                )
            )

    db.commit()
    db.refresh(college)
    return _to_college_response(college, set())


@router.delete("/{college_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_college(
    college_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    """Delete a college record (Administrator only)."""
    college = db.query(College).filter(College.id == college_id).first()
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="College not found.",
        )
    db.delete(college)
    db.commit()
