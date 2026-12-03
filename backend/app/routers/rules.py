"""
IntelliPhish Domain Rules Router
Endpoints for managing whitelist/blacklist domain rules.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.database import crud

router = APIRouter()


class DomainRuleRequest(BaseModel):
    domain: str
    rule_type: str  # "WHITELIST" or "BLACKLIST"
    reason: Optional[str] = None


@router.get("/rules")
async def get_domain_rules(
    rule_type: str = Query(None, description="Filter by WHITELIST or BLACKLIST"),
    db: AsyncSession = Depends(get_db),
):
    """List all active domain whitelist/blacklist rules."""
    rules = await crud.get_domain_rules(db, rule_type)
    return {
        "total": len(rules),
        "rules": [r.to_dict() for r in rules],
    }


@router.post("/rules")
async def add_domain_rule(req: DomainRuleRequest, db: AsyncSession = Depends(get_db)):
    """Add or update a domain whitelist/blacklist rule."""
    if req.rule_type not in ("WHITELIST", "BLACKLIST"):
        raise HTTPException(status_code=400, detail="rule_type must be 'WHITELIST' or 'BLACKLIST'")

    rule = await crud.add_domain_rule(db, req.domain, req.rule_type, req.reason)
    return {
        "message": f"Domain '{req.domain}' added to {req.rule_type}",
        "rule": rule.to_dict(),
    }


@router.delete("/rules/{rule_id}")
async def remove_domain_rule(rule_id: int, db: AsyncSession = Depends(get_db)):
    """Delete a domain rule by ID."""
    deleted = await crud.delete_domain_rule(db, rule_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Rule not found")
    return {"message": f"Rule {rule_id} deleted successfully"}
