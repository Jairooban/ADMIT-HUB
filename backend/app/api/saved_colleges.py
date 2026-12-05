"""Saved colleges bookmark management endpoints."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.deps import require_student
from app.database.session import get_db
from app.models.college import College
from app.models.saved_college import SavedCollege
from app.models.user import User
from app.schemas.college import (
    CollegeResponse,
    CourseResponse,
    SaveCollegeRequest,
    SavedCollegeResponse,
)

router = APIRouter(prefix="/api/saved-colleges", tags=["Saved Colleges"])


@router.post("", response_model=SavedCollegeResponse, status_code=status.HTTP_201_CREATED)
def save_college(
    payload: SaveCollegeRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> SavedCollegeResponse:
    """Bookmark a college for the authenticated student."""
    college = (
        db.query(College)
        .options(joinedload(College.courses))
        .filter(College.id == payload.college_id)
        .first()
    )
    if not college:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="College not found.",
        )

    existing = (
        db.query(SavedCollege)
        .filter(
            SavedCollege.student_id == current_user.id,
            SavedCollege.college_id == payload.college_id,
        )
        .first()
    )
    if existing:
        if payload.notes is not None:
            existing.notes = payload.notes.strip()
            db.commit()
            db.refresh(existing)
        record = existing
    else:
        record = SavedCollege(
            student_id=current_user.id,
            college_id=payload.college_id,
            notes=payload.notes.strip() if payload.notes else None,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

    return SavedCollegeResponse(
        id=record.id,
        college_id=record.college_id,
        notes=record.notes,
        created_at=record.created_at,
        college=CollegeResponse(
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
            is_saved=True,
            created_at=college.created_at,
            updated_at=college.updated_at,
        ),
    )


@router.get("", response_model=List[SavedCollegeResponse])
def list_saved_colleges(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> List[SavedCollegeResponse]:
    """List all colleges saved by the authenticated student."""
    saved_rows = (
        db.query(SavedCollege)
        .options(joinedload(SavedCollege.college).joinedload(College.courses))
        .filter(SavedCollege.student_id == current_user.id)
        .order_by(SavedCollege.created_at.desc())
        .all()
    )
    results: List[SavedCollegeResponse] = []
    for row in saved_rows:
        college = row.college
        results.append(
            SavedCollegeResponse(
                id=row.id,
                college_id=row.college_id,
                notes=row.notes,
                created_at=row.created_at,
                college=CollegeResponse(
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
                    is_saved=True,
                    created_at=college.created_at,
                    updated_at=college.updated_at,
                ),
            )
        )
    return results


@router.delete("/{college_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_saved_college(
    college_id: int,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> None:
    """Remove a saved college bookmark for the authenticated student."""
    record = (
        db.query(SavedCollege)
        .filter(
            SavedCollege.student_id == current_user.id,
            SavedCollege.college_id == college_id,
        )
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Saved college entry not found.",
        )
    db.delete(record)
    db.commit()
