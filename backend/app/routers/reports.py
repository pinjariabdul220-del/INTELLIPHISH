"""
IntelliPhish User Reports Router
Endpoints for submitting and viewing false positive/negative incident reports.
"""
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.database import crud

router = APIRouter()


class UserReportRequest(BaseModel):
    url: str
    report_type: str  # "FALSE_POSITIVE" or "FALSE_NEGATIVE"
    user_comment: Optional[str] = None
    original_verdict: Optional[str] = None
    original_risk_score: Optional[float] = None


@router.post("/reports")
async def submit_report(req: UserReportRequest, db: AsyncSession = Depends(get_db)):
    """Submit a false positive or false negative incident report."""
    report = await crud.add_user_report(db, req.model_dump())
    return {
        "message": "Report submitted successfully",
        "report": report.to_dict(),
    }


@router.get("/reports")
async def get_reports(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    """List all user-submitted incident reports."""
    reports = await crud.get_user_reports(db, skip, limit)
    return {
        "total_returned": len(reports),
        "reports": [r.to_dict() for r in reports],
    }
