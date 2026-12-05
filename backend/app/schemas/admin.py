"""Administrator dashboard and analytics schemas."""

from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel


class AdminUserItem(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    profile_complete: bool
    predictions_count: int
    saved_colleges_count: int
    created_at: datetime


class AdminDashboardResponse(BaseModel):
    total_users: int
    total_students: int
    total_admins: int
    total_predictions: int
    total_colleges: int
    verified_colleges_count: int
    total_saved_colleges: int
    average_predicted_probability: Optional[float] = None
    recent_users: List[AdminUserItem]


class AdminStatisticsResponse(BaseModel):
    chance_distribution: Dict[str, int]
    colleges_by_country: Dict[str, int]
    daily_predictions: List[Dict[str, object]]
    top_saved_colleges: List[Dict[str, object]]
    average_student_scores: Dict[str, Optional[float]]
    ml_metrics: Dict[str, float]
