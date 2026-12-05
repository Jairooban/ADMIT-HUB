"""Tests for the Linear Regression ML training and prediction pipeline."""

from app.core.config import get_settings
from app.ml.predictor import AdmissionPredictor
from app.ml.train_model import train_and_save_model


def test_ml_training_and_prediction_accuracy(tmp_path) -> None:
    settings = get_settings()
    model_file = tmp_path / "model.joblib"
    meta_file = tmp_path / "meta.json"

    metadata = train_and_save_model(
        dataset_path=settings.resolve_path(settings.DATASET_PATH),
        model_path=model_file,
        metadata_path=meta_file,
    )
    assert model_file.exists()
    assert meta_file.exists()
    assert metadata["train_samples"] == 400
    assert metadata["test_samples"] == 100
    assert metadata["metrics"]["r2_score"] > 0.75

    # Verify higher profile gives higher predicted probability than lower profile
    predictor = AdmissionPredictor()
    strong = predictor.predict(335, 118, 5, 4.5, 4.5, 9.5, True)
    weak = predictor.predict(295, 94, 2, 2.0, 2.0, 7.0, False)
    assert strong["predicted_probability"] > weak["predicted_probability"]
