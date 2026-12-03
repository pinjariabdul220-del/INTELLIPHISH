from fastapi import APIRouter
from app.core.threat_intel import get_global_threat_feed

router = APIRouter()

@router.get("/threat-feed")
def get_threats():
    return get_global_threat_feed()
