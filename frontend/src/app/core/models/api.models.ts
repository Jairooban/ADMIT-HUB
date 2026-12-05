export type UserRole = 'student' | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in_minutes: number;
  user: User;
}

export interface AcademicProfile {
  id?: number;
  user_id: number;
  gre_score: number | null;
  toefl_score: number | null;
  university_rating: number | null;
  sop: number | null;
  lor: number | null;
  cgpa: number | null;
  research: boolean | null;
  target_degree: string | null;
  preferred_country: string | null;
  bio: string | null;
  completion_percentage: number;
  is_complete: boolean;
  updated_at?: string;
}

export interface AcademicProfileUpdate {
  gre_score: number;
  toefl_score: number;
  university_rating: number;
  sop: number;
  lor: number;
  cgpa: number;
  research: boolean;
  target_degree?: string | null;
  preferred_country?: string | null;
  bio?: string | null;
}

export interface PredictionTrendPoint {
  id: number;
  predicted_probability: number;
  chance_category: string;
  created_at: string;
}

export interface StudentDashboard {
  student_name: string;
  student_email: string;
  profile_completion_percentage: number;
  is_profile_complete: boolean;
  latest_predicted_probability: number | null;
  latest_chance_category: string | null;
  total_predictions: number;
  saved_colleges_count: number;
  profile: AcademicProfile;
  prediction_history_chart: PredictionTrendPoint[];
  dataset_averages: {
    gre_score: number;
    toefl_score: number;
    university_rating: number;
    sop: number;
    lor: number;
    cgpa: number;
  };
}

export interface PredictionRequest {
  gre_score: number;
  toefl_score: number;
  university_rating: number;
  sop: number;
  lor: number;
  cgpa: number;
  research: boolean;
  save_to_profile: boolean;
}

export interface FactorImpact {
  feature: string;
  student_value: number;
  dataset_mean: number;
  coefficient: number;
  relative_impact: number;
}

export interface PredictionResult {
  id: number;
  student_id: number;
  gre_score: number;
  toefl_score: number;
  university_rating: number;
  sop: number;
  lor: number;
  cgpa: number;
  research: boolean;
  predicted_probability: number;
  predicted_percentage: number;
  chance_category: string;
  explanation: string;
  recommendations: string[];
  factor_impacts: FactorImpact[];
  model_version: string;
  disclaimer: string;
  created_at: string;
}

export interface PredictionHistoryItem {
  id: number;
  student_id: number;
  gre_score: number;
  toefl_score: number;
  university_rating: number;
  sop: number;
  lor: number;
  cgpa: number;
  research: boolean;
  predicted_probability: number;
  predicted_percentage: number;
  chance_category: string;
  model_version: string;
  created_at: string;
}

export interface ModelInfo {
  model_type: string;
  model_version: string;
  dataset_file: string;
  train_samples: number;
  test_samples: number;
  metrics: {
    mae: number;
    mse: number;
    rmse: number;
    r2_score: number;
  };
  coefficients: Record<string, number>;
  dataset_inspection: any;
  trained_at_utc?: string;
}

export interface Course {
  id?: number;
  college_id?: number;
  name: string;
  degree_level: string;
  duration_months: number;
  tuition_fee_usd?: number | null;
}

export interface College {
  id: number;
  name: string;
  location: string;
  country: string;
  website: string;
  description?: string | null;
  tuition_fee_usd?: number | null;
  tuition_notes?: string | null;
  min_gre: number;
  min_toefl: number;
  min_cgpa: number;
  min_university_rating: number;
  acceptance_rate?: number | null;
  data_source_label: string;
  is_verified: boolean;
  courses: Course[];
  is_saved: boolean;
  created_at: string;
  updated_at: string;
}

export interface CollegeListResponse {
  items: College[];
  total: number;
  page: number;
  page_size: number;
}

export interface CollegeRecommendationItem {
  college: College;
  matching_score: number;
  recommendation_category: string;
  compatibility_summary: string;
  requirement_gaps: string[];
}

export interface RecommendationsResponse {
  has_profile: boolean;
  profile_used?: {
    gre_score: number;
    toefl_score: number;
    cgpa: number;
    university_rating: number;
  } | null;
  predicted_probability?: number | null;
  ambitious: CollegeRecommendationItem[];
  target: CollegeRecommendationItem[];
  safer: CollegeRecommendationItem[];
  dataset_notice: string;
}

export interface SavedCollege {
  id: number;
  college_id: number;
  notes?: string | null;
  created_at: string;
  college: College;
}

export interface CompareCollegeItem {
  college: College;
  matching_score?: number | null;
  recommendation_category?: string | null;
  gre_difference?: number | null;
  toefl_difference?: number | null;
  cgpa_difference?: number | null;
  compatibility_summary: string;
}

export interface CompareCollegesResponse {
  has_student_profile: boolean;
  colleges: CompareCollegeItem[];
}

export interface AdminUserItem {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  profile_complete: boolean;
  predictions_count: number;
  saved_colleges_count: number;
  created_at: string;
}

export interface AdminDashboard {
  total_users: number;
  total_students: number;
  total_admins: number;
  total_predictions: number;
  total_colleges: number;
  verified_colleges_count: number;
  total_saved_colleges: number;
  average_predicted_probability: number | null;
  recent_users: AdminUserItem[];
}

export interface AdminStatistics {
  chance_distribution: Record<string, number>;
  colleges_by_country: Record<string, number>;
  daily_predictions: { date: string; count: number }[];
  top_saved_colleges: { name: string; saves: number }[];
  average_student_scores: {
    gre_score: number | null;
    toefl_score: number | null;
    cgpa: number | null;
  };
  ml_metrics: Record<string, number>;
}
