from fastapi import APIRouter
from app.core.ml_engine import MODEL_METRICS

router = APIRouter()

@router.get("/models/benchmark")
def get_model_benchmarks():
    return {
        "models": MODEL_METRICS,
        "primary_model": "XGBoost Classifier",
        "dataset_size": 88647,
        "features_count": 32,
        "cross_validation_folds": 10,
        "evaluation_metrics": ["Accuracy", "Precision", "Recall", "F1-Score", "ROC-AUC"]
    }
