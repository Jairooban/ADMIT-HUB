"""College, course, recommendation, saved college, and comparison schemas."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class CourseBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    degree_level: str = Field(default="MS", max_length=50)
    duration_months: int = Field(default=24, ge=6, le=72)
    tuition_fee_usd: Optional[int] = Field(default=None, ge=0)


class CourseCreate(CourseBase):
    pass


class CourseResponse(CourseBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    college_id: int


class CollegeBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    location: str = Field(..., min_length=2, max_length=150)
    country: str = Field(..., min_length=2, max_length=100)
    website: str = Field(..., min_length=4, max_length=255)
    description: Optional[str] = None
    tuition_fee_usd: Optional[int] = Field(default=None, ge=0)
    tuition_notes: Optional[str] = Field(default=None, max_length=255)
    min_gre: int = Field(..., ge=260, le=340)
    min_toefl: int = Field(..., ge=0, le=120)
    min_cgpa: float = Field(..., ge=0.0, le=10.0)
    min_university_rating: int = Field(default=3, ge=1, le=5)
    acceptance_rate: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    data_source_label: str = Field(
        default="Sample Dataset (Admin Editable)",
        max_length=100,
    )
    is_verified: bool = False


class CollegeCreate(CollegeBase):
    courses: List[CourseCreate] = []


class CollegeUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    location: Optional[str] = Field(default=None, min_length=2, max_length=150)
    country: Optional[str] = Field(default=None, min_length=2, max_length=100)
    website: Optional[str] = Field(default=None, min_length=4, max_length=255)
    description: Optional[str] = None
    tuition_fee_usd: Optional[int] = Field(default=None, ge=0)
    tuition_notes: Optional[str] = Field(default=None, max_length=255)
    min_gre: Optional[int] = Field(default=None, ge=260, le=340)
    min_toefl: Optional[int] = Field(default=None, ge=0, le=120)
    min_cgpa: Optional[float] = Field(default=None, ge=0.0, le=10.0)
    min_university_rating: Optional[int] = Field(default=None, ge=1, le=5)
    acceptance_rate: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    data_source_label: Optional[str] = Field(default=None, max_length=100)
    is_verified: Optional[bool] = None
    courses: Optional[List[CourseCreate]] = None


class CollegeResponse(CollegeBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    courses: List[CourseResponse] = []
    is_saved: bool = False
    created_at: datetime
    updated_at: datetime


class CollegeListResponse(BaseModel):
    items: List[CollegeResponse]
    total: int
    page: int
    page_size: int


class CollegeRecommendationItem(BaseModel):
    college: CollegeResponse
    matching_score: float
    recommendation_category: str  # "Ambitious Colleges" | "Target Colleges" | "Safer Options"
    compatibility_summary: str
    requirement_gaps: List[str]


class RecommendationsResponse(BaseModel):
    has_profile: bool
    profile_used: Optional[dict] = None
    predicted_probability: Optional[float] = None
    ambitious: List[CollegeRecommendationItem]
    target: List[CollegeRecommendationItem]
    safer: List[CollegeRecommendationItem]
    dataset_notice: str = (
        "Note: Universities marked 'Sample Dataset (Admin Editable)' use representative sample thresholds "
        "until verified and updated by an administrator."
    )


class SaveCollegeRequest(BaseModel):
    college_id: int
    notes: Optional[str] = Field(default=None, max_length=500)


class SavedCollegeResponse(BaseModel):
    id: int
    college_id: int
    notes: Optional[str] = None
    created_at: datetime
    college: CollegeResponse


class CompareCollegesRequest(BaseModel):
    college_ids: List[int] = Field(..., min_length=2, max_length=5)


class CompareCollegeItem(BaseModel):
    college: CollegeResponse
    matching_score: Optional[float] = None
    recommendation_category: Optional[str] = None
    gre_difference: Optional[int] = None
    toefl_difference: Optional[int] = None
    cgpa_difference: Optional[float] = None
    compatibility_summary: str


class CompareCollegesResponse(BaseModel):
    has_student_profile: bool
    colleges: List[CompareCollegeItem]
