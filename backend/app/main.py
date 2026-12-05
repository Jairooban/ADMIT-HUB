"""Main FastAPI application entry point for ADMIT HUB."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import admin, auth, colleges, predictions, saved_colleges, students
from app.core.config import get_settings
from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.ml.predictor import get_predictor
from app.utils.seed import seed_sample_colleges

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database schema, seed sample college catalog, and warm ML model."""
    init_db()
    db = SessionLocal()
    try:
        seed_sample_colleges(db)
    finally:
        db.close()
    get_predictor()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "REST API for ADMIT HUB — Smart College Admission Prediction and Recommendation System. "
        "Powered by FastAPI, SQLAlchemy, and scikit-learn Linear Regression."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(students.router)
app.include_router(predictions.router)
app.include_router(colleges.router)
app.include_router(saved_colleges.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["Health"])
def health_check() -> dict:
    """Verify API and ML model readiness."""
    predictor = get_predictor()
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "model_loaded": predictor.model is not None,
        "model_version": predictor.metadata.get("model_version"),
    }
