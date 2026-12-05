"""Loaded Linear Regression predictor and transparent explanation builder."""

import json
from functools import lru_cache
from typing import Any, Dict, List, Tuple

import joblib
import pandas as pd

from app.core.config import get_settings
from app.ml.preprocess import FEATURE_COLUMNS
from app.ml.train_model import train_and_save_model


class AdmissionPredictor:
    """Wrapper around persisted scikit-learn LinearRegression model."""

    def __init__(self) -> None:
        settings = get_settings()
        self.model_path = settings.resolve_path(settings.MODEL_PATH)
        self.metadata_path = settings.resolve_path(settings.MODEL_METADATA_PATH)

        if not self.model_path.exists() or not self.metadata_path.exists():
            train_and_save_model(
                model_path=self.model_path,
                metadata_path=self.metadata_path,
            )

        self.model = joblib.load(self.model_path)
        with open(self.metadata_path, "r", encoding="utf-8") as f:
            self.metadata: Dict[str, Any] = json.load(f)

    def predict(
        self,
        gre_score: int,
        toefl_score: int,
        university_rating: int,
        sop: float,
        lor: float,
        cgpa: float,
        research: bool,
    ) -> Dict[str, Any]:
        """Generate an admission probability estimate and transparent rationale."""
        row = pd.DataFrame(
            [
                {
                    "GRE Score": gre_score,
                    "TOEFL Score": toefl_score,
                    "University Rating": university_rating,
                    "SOP": sop,
                    "LOR": lor,
                    "CGPA": cgpa,
                    "Research": 1 if research else 0,
                }
            ],
            columns=FEATURE_COLUMNS,
        )

        raw_prediction = float(self.model.predict(row)[0])
        # Linear regression can extrapolate slightly outside [0, 1] at extremes; clamp for probability display.
        clamped_prob = max(0.0, min(1.0, raw_prediction))
        category = self._categorize_probability(clamped_prob)
        explanation, factor_impacts = self._build_explanation(row.iloc[0].to_dict(), clamped_prob)
        suggestions = self._build_improvement_recommendations(
            gre_score=gre_score,
            toefl_score=toefl_score,
            university_rating=university_rating,
            sop=sop,
            lor=lor,
            cgpa=cgpa,
            research=research,
        )

        return {
            "predicted_probability": round(clamped_prob, 4),
            "raw_model_output": round(raw_prediction, 4),
            "chance_category": category,
            "explanation": explanation,
            "recommendations": suggestions,
            "factor_impacts": factor_impacts,
            "model_version": self.metadata.get("model_version", "1.0.0"),
        }

    @staticmethod
    def _categorize_probability(prob: float) -> str:
        if prob >= 0.75:
            return "Higher estimated chance"
        if prob >= 0.55:
            return "Moderate estimated chance"
        return "Lower estimated chance"

    def _build_explanation(
        self,
        inputs: Dict[str, float],
        clamped_prob: float,
    ) -> Tuple[str, List[Dict[str, Any]]]:
        """Compare student features against dataset averages using trained linear coefficients."""
        coefs: Dict[str, float] = self.metadata.get("coefficients", {})
        stats: Dict[str, Dict[str, float]] = self.metadata.get("dataset_inspection", {}).get(
            "feature_stats", {}
        )

        impacts: List[Dict[str, Any]] = []
        strengths: List[str] = []
        gaps: List[str] = []

        for feat in FEATURE_COLUMNS:
            val = float(inputs[feat])
            mean_val = float(stats.get(feat, {}).get("mean", val))
            coef = float(coefs.get(feat, 0.0))
            delta_impact = coef * (val - mean_val)
            impacts.append(
                {
                    "feature": feat,
                    "student_value": val,
                    "dataset_mean": round(mean_val, 2),
                    "coefficient": round(coef, 5),
                    "relative_impact": round(delta_impact, 4),
                }
            )
            if delta_impact >= 0.01:
                strengths.append(f"{feat} ({val:g} vs dataset avg {mean_val:.2f})")
            elif delta_impact <= -0.01:
                gaps.append(f"{feat} ({val:g} vs dataset avg {mean_val:.2f})")

        pct = clamped_prob * 100
        parts = [
            f"Based on the trained Linear Regression model ({self.metadata.get('train_samples', 400)} training records), "
            f"your academic profile yields an estimated admission probability of {pct:.1f}% ({self._categorize_probability(clamped_prob)})."
        ]
        if strengths:
            parts.append("Key positive contributors above dataset averages: " + "; ".join(strengths) + ".")
        if gaps:
            parts.append("Areas below dataset averages lowering the estimate: " + "; ".join(gaps) + ".")
        parts.append(
            "Note: This estimate reflects historical graduate admission patterns in the dataset and is not an admission guarantee."
        )
        return " ".join(parts), impacts

    @staticmethod
    def _build_improvement_recommendations(
        gre_score: int,
        toefl_score: int,
        university_rating: int,
        sop: float,
        lor: float,
        cgpa: float,
        research: bool,
    ) -> List[str]:
        recs: List[str] = []
        if cgpa < 8.5:
            recs.append(
                "CGPA has the largest positive weight in the model; prioritize strong grades in remaining core coursework and highlight upward grade trends."
            )
        if gre_score < 320:
            recs.append(
                f"Your GRE score ({gre_score}) can be strengthened toward 320+ through targeted quantitative and verbal practice."
            )
        if toefl_score < 108:
            recs.append(
                f"Raising your TOEFL score ({toefl_score}) above 108 can help meet competitive English proficiency thresholds."
            )
        if not research:
            recs.append(
                "Gain verifiable research experience (faculty projects, capstone research, or publications), which positively influences graduate admit estimates."
            )
        if sop < 4.0:
            recs.append(
                "Refine your Statement of Purpose (SOP) to clearly connect your academic background, research interests, and target program fit."
            )
        if lor < 4.0:
            recs.append(
                "Seek stronger Letters of Recommendation (LOR) from professors or research supervisors who can speak to specific technical outcomes."
            )
        if university_rating <= 2:
            recs.append(
                "Offset a lower undergraduate institution rating by showcasing standout standardized test scores, projects, and research output."
            )
        if not recs:
            recs.append(
                "Your academic metrics are competitive across all core predictors. Focus on tailoring your SOP and selecting a balanced mix of Ambitious, Target, and Safer programs."
            )
        return recs


@lru_cache
def get_predictor() -> AdmissionPredictor:
    return AdmissionPredictor()
