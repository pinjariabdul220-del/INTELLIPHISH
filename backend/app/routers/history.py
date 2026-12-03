"""
IntelliPhish Scan History Router
Endpoints for querying scan logs and aggregate statistics.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.database import crud

router = APIRouter()


@router.get("/history")
async def get_scan_history(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=200, description="Number of records to return"),
    domain: str = Query(None, description="Filter by domain (partial match)"),
    verdict: str = Query(None, description="Filter by verdict (e.g. 'Phishing Website')"),
    risk_category: str = Query(None, description="Filter by risk category (SAFE/LOW/MEDIUM/HIGH/CRITICAL)"),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve paginated scan history with optional filtering."""
    scans = await crud.get_scan_history(db, skip, limit, domain, verdict, risk_category)
    return {
        "total_returned": len(scans),
        "skip": skip,
        "limit": limit,
        "filters": {"domain": domain, "verdict": verdict, "risk_category": risk_category},
        "scans": [s.to_dict() for s in scans],
    }


@router.get("/history/stats")
async def get_scan_stats(db: AsyncSession = Depends(get_db)):
    """Get aggregate scan statistics (total scans, phishing %, top domains, cache hit rate)."""
    stats = await crud.get_scan_stats(db)
    return stats
