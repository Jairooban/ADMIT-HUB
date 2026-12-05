"""Admission ML prediction and prediction history endpoints."""

import json
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_student
from app.database.session import get_db
from app.ml.predictor import get_predictor
from app.models.prediction import Prediction
from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.prediction import (
    FactorImpact,
    ModelInfoResponse,
    PredictionHistoryItem,
    PredictionRequest,
    PredictionResponse,
)

router = APIRouter(prefix="/api/predictions", tags=["Predictions"])


@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info() -> ModelInfoResponse:
    """Return actual trained Linear Regression evaluation metrics and dataset statistics."""
    predictor = get_predictor()
    meta = predictor.metadata
    return ModelInfoResponse(
        model_type=meta.get("model_type", "LinearRegression"),
        model_version=meta.get("model_version", "1.0.0"),
        dataset_file=meta.get("dataset_file", "Admission_Predict_Ver1.1.csv"),
        train_samples=meta.get("train_samples", 0),
        test_samples=meta.get("test_samples", 0),
        metrics=meta.get("metrics", {}),
        coefficients=meta.get("coefficients", {}),
        dataset_inspection=meta.get("dataset_inspection", {}),
        trained_at_utc=meta.get("trained_at_utc"),
    )


@router.post("/predict", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
def run_prediction(
    payload: PredictionRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> PredictionResponse:
    """Run the persisted Linear Regression model on student inputs and store the prediction."""
    predictor = get_predictor()
    result = predictor.predict(
        gre_score=payload.gre_score,
        toefl_score=payload.toefl_score,
        university_rating=payload.university_rating,
        sop=payload.sop,
        lor=payload.lor,
        cgpa=payload.cgpa,
        research=payload.research,
    )

    if payload.save_to_profile:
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

    prediction = Prediction(
        student_id=current_user.id,
        gre_score=payload.gre_score,
        toefl_score=payload.toefl_score,
        university_rating=payload.university_rating,
        sop=payload.sop,
        lor=payload.lor,
        cgpa=payload.cgpa,
        research=payload.research,
        predicted_probability=result["predicted_probability"],
        chance_category=result["chance_category"],
        explanation=result["explanation"],
        recommendations_text=json.dumps(result["recommendations"]),
        model_version=result["model_version"],
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    return PredictionResponse(
        id=prediction.id,
        student_id=prediction.student_id,
        gre_score=prediction.gre_score,
        toefl_score=prediction.toefl_score,
        university_rating=prediction.university_rating,
        sop=prediction.sop,
        lor=prediction.lor,
        cgpa=prediction.cgpa,
        research=prediction.research,
        predicted_probability=prediction.predicted_probability,
        predicted_percentage=round(prediction.predicted_probability * 100.0, 1),
        chance_category=prediction.chance_category,
        explanation=prediction.explanation,
        recommendations=result["recommendations"],
        factor_impacts=[FactorImpact(**fi) for fi in result["factor_impacts"]],
        model_version=prediction.model_version,
        created_at=prediction.created_at,
    )


@router.get("/history", response_model=List[PredictionHistoryItem])
def get_prediction_history(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> List[PredictionHistoryItem]:
    """Return the authenticated student's own prediction history."""
    rows = (
        db.query(Prediction)
        .filter(Prediction.student_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )
    return [
        PredictionHistoryItem(
            id=r.id,
            student_id=r.student_id,
            gre_score=r.gre_score,
            toefl_score=r.toefl_score,
            university_rating=r.university_rating,
            sop=r.sop,
            lor=r.lor,
            cgpa=r.cgpa,
            research=r.research,
            predicted_probability=r.predicted_probability,
            predicted_percentage=round(r.predicted_probability * 100.0, 1),
            chance_category=r.chance_category,
            model_version=r.model_version,
            created_at=r.created_at,
        )
        for r in rows
    ]


@router.get("/{prediction_id}", response_model=PredictionResponse)
def get_prediction_detail(
    prediction_id: int,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> PredictionResponse:
    """Return full details for a single prediction owned by the authenticated student."""
    prediction = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.student_id == current_user.id)
        .first()
    )
    if not prediction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prediction record not found.",
        )

    try:
        recommendations = json.loads(prediction.recommendations_text)
    except (json.JSONDecodeError, TypeError):
        recommendations = [prediction.recommendations_text] if prediction.recommendations_text else []

    predictor = get_predictor()
    # Recompute factor impacts cleanly for visualization
    computed = predictor.predict(
        gre_score=prediction.gre_score,
        toefl_score=prediction.toefl_score,
        university_rating=prediction.university_rating,
        sop=prediction.sop,
        lor=prediction.lor,
        cgpa=prediction.cgpa,
        research=prediction.research,
    )

    return PredictionResponse(
        id=prediction.id,
        student_id=prediction.student_id,
        gre_score=prediction.gre_score,
        toefl_score=prediction.toefl_score,
        university_rating=prediction.university_rating,
        sop=prediction.sop,
        lor=prediction.lor,
        cgpa=prediction.cgpa,
        research=prediction.research,
        predicted_probability=prediction.predicted_probability,
        predicted_percentage=round(prediction.predicted_probability * 100.0, 1),
        chance_category=prediction.chance_category,
        explanation=prediction.explanation,
        recommendations=recommendations,
        factor_impacts=[FactorImpact(**fi) for fi in computed["factor_impacts"]],
        model_version=prediction.model_version,
        created_at=prediction.created_at,
    )
