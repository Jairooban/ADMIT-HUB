# ADMIT HUB — Microsoft SQL Server & Database Setup Guide

ADMIT HUB uses **SQLAlchemy 2.x ORM** with a relational schema designed for **Microsoft SQL Server** (`mssql+pyodbc://`).

## 1. Relational Schema Overview

The database consists of six normalized tables with primary keys, foreign keys, unique constraints, check constraints, and UTC timestamps:

1. **`Users`** — Stores Student and Administrator accounts (`id`, `full_name`, `email` [UNIQUE], `password_hash`, `role` [`student` | `admin`], `is_active`, `created_at`, `updated_at`).
2. **`StudentProfiles`** — One-to-one with `Users` (`user_id` [UNIQUE FK]). Stores the 7 Graduate Admission ML fields (`gre_score`, `toefl_score`, `university_rating`, `sop`, `lor`, `cgpa`, `research`) plus optional `target_degree`, `preferred_country`, `bio`.
3. **`Predictions`** — Many-to-one with `Users` (`student_id` FK). Persists every ML prediction run, input metrics, `predicted_probability`, `chance_category`, `explanation`, `recommendations_text`, `model_version`, and `created_at`.
4. **`Colleges`** — Stores university metadata, minimum academic thresholds (`min_gre`, `min_toefl`, `min_cgpa`, `min_university_rating`), tuition estimates, `data_source_label`, and `is_verified` flag.
5. **`Courses`** — Many-to-one with `Colleges` (`college_id` FK) storing graduate degree programs.
6. **`SavedColleges`** — Join table linking `Users` and `Colleges` with a unique `(student_id, college_id)` constraint and optional student notes.

---

## 2. Setting Up Microsoft SQL Server

### Prerequisites
1. **Microsoft SQL Server** (Express, Developer, Standard, or Enterprise) running locally or remotely.
2. **ODBC Driver 17 or 18 for SQL Server** installed on the machine running the FastAPI backend.

### Step 1: Create the Schema
Run [`backend/scripts/sqlserver_schema.sql`](../backend/scripts/sqlserver_schema.sql) in **SQL Server Management Studio (SSMS)** or via `sqlcmd`:

```powershell
sqlcmd -S localhost\SQLEXPRESS -E -i backend\scripts\sqlserver_schema.sql
```

Or with SQL Server Authentication:

```powershell
sqlcmd -S localhost,1433 -U sa -P "YOUR_STRONG_PASSWORD" -i backend\scripts\sqlserver_schema.sql
```

### Step 2: Configure `backend/.env`
Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`:

**Windows Authentication (Local SQLEXPRESS):**
```env
DATABASE_URL=mssql+pyodbc://@localhost\SQLEXPRESS/AdmitHubDB?driver=ODBC+Driver+17+for+SQL+Server&Trusted_Connection=yes
```

**SQL Server Authentication:**
```env
DATABASE_URL=mssql+pyodbc://sa:YOUR_STRONG_PASSWORD@localhost:1433/AdmitHubDB?driver=ODBC+Driver+17+for+SQL+Server&TrustServerCertificate=yes
```

*(For ODBC Driver 18, use `driver=ODBC+Driver+18+for+SQL+Server&TrustServerCertificate=yes`.)*

### Step 3: Seed Sample College Data & Create an Administrator
```powershell
cd backend
.\.venv\Scripts\python.exe scripts\seed_sample_data.py
.\.venv\Scripts\python.exe scripts\create_admin.py --name "ADMIT HUB Admin" --email admin@example.com
```

---

## 3. Local Fallback (SQLite) for Machines Without SQL Server
If Microsoft SQL Server is not yet installed on a development machine, SQLAlchemy can run against a local SQLite database for immediate testing by setting:

```env
DATABASE_URL=sqlite:///./admit_hub.db
```

All ORM constraints, foreign key cascades (`PRAGMA foreign_keys=ON`), and API workflows behave consistently. Switch `DATABASE_URL` back to `mssql+pyodbc://...` when deploying to SQL Server.
