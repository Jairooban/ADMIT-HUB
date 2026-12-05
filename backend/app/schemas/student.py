"""Student academic profile and dashboard schemas."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class AcademicProfileUpdate(BaseModel):
    gre_score: int = Field(..., ge=260, le=340, description="GRE score (260 - 340)")
    toefl_score: int = Field(..., ge=0, le=120, description="TOEFL iBT score (0 - 120)")
    university_rating: int = Field(..., ge=1, le=5, description="Undergraduate university rating (1 - 5)")
    sop: float = Field(..., ge=1.0, le=5.0, description="Statement of Purpose strength (1.0 - 5.0)")
    lor: float = Field(..., ge=1.0, le=5.0, description="Letter of Recommendation strength (1.0 - 5.0)")
    cgpa: float = Field(..., ge=0.0, le=10.0, description="Undergraduate CGPA on 10-point scale (0.0 - 10.0)")
    research: bool = Field(..., description="Research experience (True/False)")
    target_degree: Optional[str] = Field(default=None, max_length=100)
    preferred_country: Optional[str] = Field(default=None, max_length=100)
    bio: Optional[str] = Field(default=None, max_length=500)


class AcademicProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[int] = None
    user_id: int
    gre_score: Optional[int] = None
    toefl_score: Optional[int] = None
    university_rating: Optional[int] = None
    sop: Optional[float] = None
    lor: Optional[float] = None
    cgpa: Optional[float] = None
    research: Optional[bool] = None
    target_degree: Optional[str] = None
    preferred_country: Optional[str] = None
    bio: Optional[str] = None
    completion_percentage: int = 0
    is_complete: bool = False
    updated_at: Optional[datetime] = None


class PredictionTrendPoint(BaseModel):
    id: int
    predicted_probability: float
    chance_category: str
    created_at: datetime


class StudentDashboardResponse(BaseModel):
    student_name: str
    student_email: str
    profile_completion_percentage: int
    is_profile_complete: bool
    latest_predicted_probability: Optional[float] = None
    latest_chance_category: Optional[str] = None
    total_predictions: int
    saved_colleges_count: int
    profile: AcademicProfileResponse
    prediction_history_chart: List[PredictionTrendPoint]
    dataset_averages: dict
