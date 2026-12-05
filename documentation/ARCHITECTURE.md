# ADMIT HUB — System Architecture

## 1. High-Level Layers
```text
Angular 22 SPA (http://localhost:4200)
   │  REST + Bearer JWT (authInterceptor)
   ▼
FastAPI Backend (http://localhost:8000)
   ├── API Routers (auth, students, predictions, colleges, saved_colleges, admin)
   ├── Services (profile completion, recommendation tiering)
   ├── ML Predictor (Joblib LinearRegression + feature contribution breakdown)
   └── SQLAlchemy 2.x ORM
          │  mssql+pyodbc:// (SQL Server) or sqlite:/// (Local fallback)
          ▼
Relational Database (Users, StudentProfiles, Predictions, Colleges, Courses, SavedColleges)
```

## 2. Security & Authorization
- Passwords hashed with `bcrypt` (12 rounds).
- Signed JWTs (`HS256`) issued on `/api/auth/register` and `/api/auth/login`.
- Route guards in Angular (`authGuard`, `adminGuard`, `guestGuard`) mirror backend FastAPI dependencies (`require_student`, `require_admin`).
- Student prediction history and saved colleges are strictly scoped to `current_user.id`.

## 3. ML & Recommendation Separation
- **ML Admission Probability**: Computed solely by `sklearn.linear_model.LinearRegression` trained on `Admission_Predict_Ver1.1.csv`.
- **College Recommendations**: Computed deterministically by `compute_college_match()` comparing the student's metrics against stored university requirements (`min_gre`, `min_toefl`, `min_cgpa`, `min_university_rating`) and categorizing into **Ambitious Colleges**, **Target Colleges**, and **Safer Options**.
