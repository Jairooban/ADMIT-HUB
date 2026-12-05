"""Reproducible Linear Regression training script for ADMIT HUB."""

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

import joblib
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

from app.core.config import get_settings
from app.ml.preprocess import FEATURE_COLUMNS, TARGET_COLUMN, load_and_clean_dataset


def train_and_save_model(
    dataset_path: Path | None = None,
    model_path: Path | None = None,
    metadata_path: Path | None = None,
) -> Dict[str, Any]:
    """Train a Linear Regression model on the Graduate Admission dataset and persist via Joblib."""
    settings = get_settings()
    csv_path = dataset_path or settings.resolve_path(settings.DATASET_PATH)
    out_model_path = model_path or settings.resolve_path(settings.MODEL_PATH)
    out_meta_path = metadata_path or settings.resolve_path(settings.MODEL_METADATA_PATH)

    df, inspection_report = load_and_clean_dataset(csv_path)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = LinearRegression()
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = float(mean_absolute_error(y_test, y_pred))
    mse = float(mean_squared_error(y_test, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_test, y_pred))

    out_model_path.parent.mkdir(parents=True, exist_ok=True)
    out_meta_path.parent.mkdir(parents=True, exist_ok=True)

    joblib.dump(model, out_model_path)

    coefficients = {
        feature: float(round(coef, 6))
        for feature, coef in zip(FEATURE_COLUMNS, model.coef_)
    }

    metadata: Dict[str, Any] = {
        "model_type": "LinearRegression (scikit-learn)",
        "model_version": "1.0.0",
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset_file": csv_path.name,
        "feature_columns": FEATURE_COLUMNS,
        "target_column": TARGET_COLUMN,
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "random_state": 42,
        "intercept": float(round(model.intercept_, 6)),
        "coefficients": coefficients,
        "metrics": {
            "mae": round(mae, 6),
            "mse": round(mse, 6),
            "rmse": round(rmse, 6),
            "r2_score": round(r2, 6),
        },
        "dataset_inspection": inspection_report,
    }

    with open(out_meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    return metadata


if __name__ == "__main__":
    meta = train_and_save_model()
    print("=== ADMIT HUB ML Training Complete ===")
    print(f"Dataset: {meta['dataset_file']} (train={meta['train_samples']}, test={meta['test_samples']})")
    print(f"Metrics on test split:")
    print(f"  MAE  : {meta['metrics']['mae']:.4f}")
    print(f"  MSE  : {meta['metrics']['mse']:.4f}")
    print(f"  RMSE : {meta['metrics']['rmse']:.4f}")
    print(f"  R^2  : {meta['metrics']['r2_score']:.4f}")
