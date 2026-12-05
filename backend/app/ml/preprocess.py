"""Dataset loading, inspection, and cleaning for Graduate Admission Prediction."""

from pathlib import Path
from typing import Dict, List, Tuple

import pandas as pd

FEATURE_COLUMNS: List[str] = [
    "GRE Score",
    "TOEFL Score",
    "University Rating",
    "SOP",
    "LOR",
    "CGPA",
    "Research",
]
TARGET_COLUMN: str = "Chance of Admit"


def load_and_clean_dataset(csv_path: Path) -> Tuple[pd.DataFrame, Dict[str, object]]:
    """Load the Graduate Admission CSV, strip whitespace, inspect nulls, and clean data."""
    if not csv_path.exists():
        raise FileNotFoundError(f"Dataset not found at: {csv_path}")

    raw_df = pd.read_csv(csv_path)
    original_columns = list(raw_df.columns)
    raw_rows = int(len(raw_df))

    # Strip trailing/leading whitespace from headers (e.g., 'LOR ', 'Chance of Admit ')
    df = raw_df.copy()
    df.columns = [col.strip() for col in df.columns]

    if "Serial No." in df.columns:
        df = df.drop(columns=["Serial No."])

    missing_before = {col: int(cnt) for col, cnt in df.isna().sum().items()}
    duplicate_rows = int(df.duplicated().sum())

    required_cols = FEATURE_COLUMNS + [TARGET_COLUMN]
    missing_cols = [c for c in required_cols if c not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset missing required columns: {missing_cols}")

    df = df[required_cols].apply(pd.to_numeric, errors="coerce")
    df = df.dropna().reset_index(drop=True)

    # Compute dataset statistics for validation & transparent explanation
    feature_stats: Dict[str, Dict[str, float]] = {}
    for col in required_cols:
        feature_stats[col] = {
            "min": float(df[col].min()),
            "max": float(df[col].max()),
            "mean": float(round(df[col].mean(), 4)),
            "std": float(round(df[col].std(), 4)),
        }

    report: Dict[str, object] = {
        "original_columns": original_columns,
        "cleaned_columns": list(df.columns),
        "raw_rows": raw_rows,
        "clean_rows": int(len(df)),
        "missing_values_before_cleaning": missing_before,
        "duplicate_rows_detected": duplicate_rows,
        "feature_stats": feature_stats,
    }
    return df, report
