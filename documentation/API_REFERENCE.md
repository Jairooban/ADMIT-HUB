# ADMIT HUB — REST API Reference

Interactive Swagger documentation is available when the backend is running at:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new Student account and return JWT token.
- `POST /api/auth/login` — Authenticate Student or Administrator (`remember_me` extends token expiry).
- `GET /api/auth/me` — Get current authenticated user.
- `PUT /api/auth/settings` — Update display name.
- `PUT /api/auth/change-password` — Change account password.

## Student Profile & Dashboard (`/api/students`)
- `GET /api/students/profile` — Fetch student's academic profile and completion percentage.
- `PUT /api/students/profile` — Save/update the 7 ML academic fields with range validation.
- `GET /api/students/dashboard` — Fetch dashboard KPIs, profile summary, prediction trend, and dataset averages.

## Admission Predictions (`/api/predictions`)
- `GET /api/predictions/model-info` — Inspect trained Linear Regression metrics, coefficients, and dataset stats.
- `POST /api/predictions/predict` — Run ML inference via Joblib model, persist to `Predictions` table, and return explanation + suggestions.
- `GET /api/predictions/history` — List only the logged-in student's past predictions.
- `GET /api/predictions/{prediction_id}` — Get detailed explanation and factor impact breakdown for a single prediction owned by the student.

## Colleges, Recommendations & Comparison (`/api/colleges`)
- `GET /api/colleges` — Paginated college directory with search and country filtering.
- `GET /api/colleges/recommendations` — Categorize colleges into `Ambitious Colleges`, `Target Colleges`, and `Safer Options`.
- `POST /api/colleges/compare` — Compare 2–5 colleges side-by-side with score gaps.
- `GET /api/colleges/{college_id}` — View full college details and courses.
- `POST /api/colleges` *(Admin only)* — Create college + courses.
- `PUT /api/colleges/{college_id}` *(Admin only)* — Update college + courses.
- `DELETE /api/colleges/{college_id}` *(Admin only)* — Delete college.

## Saved Colleges (`/api/saved-colleges`)
- `POST /api/saved-colleges` — Bookmark a college.
- `GET /api/saved-colleges` — List saved colleges.
- `DELETE /api/saved-colleges/{college_id}` — Remove a saved college.

## Administration (`/api/admin`, Admin role required)
- `GET /api/admin/dashboard` — Platform KPIs and recent users.
- `GET /api/admin/users` — Search/filter registered students and users.
- `PATCH /api/admin/users/{user_id}/status` — Activate or deactivate a user account.
- `GET /api/admin/statistics` — Platform analytics, chance distribution, top saved colleges, and ML metrics.
