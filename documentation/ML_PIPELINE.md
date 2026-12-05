# ADMIT HUB — Machine Learning Pipeline Documentation

## 1. Dataset
- **File**: `backend/datasets/Admission_Predict_Ver1.1.csv`
- **Rows**: 500 graduate applicant records (0 missing values, 0 duplicates after stripping column headers).
- **Columns inspected**:
  - Dropped identifier: `Serial No.`
  - Input features (7): `GRE Score`, `TOEFL Score`, `University Rating`, `SOP`, `LOR`, `CGPA`, `Research`
  - Target variable: `Chance of Admit` (continuous value in `[0.34, 0.97]`)

### Observed Dataset Feature Statistics (500 records)
| Feature | Min | Max | Mean | Std Dev |
|---|---:|---:|---:|---:|
| GRE Score | 290 | 340 | 316.47 | 11.30 |
| TOEFL Score | 92 | 120 | 107.19 | 6.08 |
| University Rating | 1 | 5 | 3.11 | 1.14 |
| SOP | 1.0 | 5.0 | 3.37 | 0.99 |
| LOR | 1.0 | 5.0 | 3.48 | 0.93 |
| CGPA | 6.80 | 9.92 | 8.58 | 0.60 |
| Research | 0 | 1 | 0.56 | 0.50 |
| Chance of Admit | 0.34 | 0.97 | 0.7217 | 0.1411 |

---

## 2. Model Training & Persistence
- **Algorithm**: `sklearn.linear_model.LinearRegression`
- **Train / Test Split**: 80% training (400 rows) / 20% testing (100 rows) with `random_state=42`.
- **Artifacts**:
  - `backend/saved_models/admission_linear_regression.joblib`
  - `backend/saved_models/model_metadata.json`

### Actual Measured Test Split Evaluation Metrics
- **MAE**: `0.0427`
- **MSE**: `0.0037`
- **RMSE**: `0.0609`
- **R² Score**: `0.8188`

### Trained Model Coefficients
- **Intercept**: `-1.421447`
- `GRE Score`: `+0.002434`
- `TOEFL Score`: `+0.002996`
- `University Rating`: `+0.002569`
- `SOP`: `+0.001814`
- `LOR`: `+0.017238`
- `CGPA`: `+0.112527`
- `Research`: `+0.024027`

## 3. Reproducible Training Command
```powershell
cd backend
.\.venv\Scripts\python.exe -m app.ml.train_model
```

## 4. Prediction Transparency & Disclaimer
Predictions represent statistical estimates based on historical graduate admission patterns in `Admission_Predict_Ver1.1.csv` and are **not guaranteed admission decisions**. Outputs are bounded to `[0.0, 1.0]` for probability presentation and categorized as:
- **Higher estimated chance**: `>= 75%`
- **Moderate estimated chance**: `55% - 74.9%`
- **Lower estimated chance**: `< 55%`
