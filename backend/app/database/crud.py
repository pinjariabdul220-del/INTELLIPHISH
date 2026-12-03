"""
IntelliPhish Database CRUD Operations
Async helper functions for scan history, domain rules, user reports, and stats.
"""
import datetime
from typing import Optional, List
from sqlalchemy import select, func, desc, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import ScanHistory, DomainRule, UserReport, ThreatIntelRecord


# ─────────────────────────── Scan History ───────────────────────────

async def log_scan(db: AsyncSession, scan_data: dict) -> ScanHistory:
    """Insert a new scan result into the history table."""
    record = ScanHistory(
        url=scan_data.get("url", ""),
        domain=scan_data.get("domain", ""),
        risk_score=scan_data.get("risk_score", 0.0),
        verdict=scan_data.get("verdict", "Unknown"),
        risk_category=scan_data.get("risk_category", "UNKNOWN"),
        confidence=scan_data.get("confidence"),
        model_used=scan_data.get("model_used"),
        threat_intel_match=scan_data.get("threat_intel_match", False),
        shap_top_features=scan_data.get("shap_top_features"),
        explanations=scan_data.get("explanations"),
        response_time_ms=scan_data.get("response_time_ms"),
        cached=scan_data.get("cached", False),
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get_scan_history(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 50,
    domain: Optional[str] = None,
    verdict: Optional[str] = None,
    risk_category: Optional[str] = None,
) -> List[ScanHistory]:
    """Query scan history with optional filters and pagination."""
    query = select(ScanHistory).order_by(desc(ScanHistory.scanned_at))

    if domain:
        query = query.where(ScanHistory.domain.ilike(f"%{domain}%"))
    if verdict:
        query = query.where(ScanHistory.verdict == verdict)
    if risk_category:
        query = query.where(ScanHistory.risk_category == risk_category)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_scan_stats(db: AsyncSession) -> dict:
    """Get aggregate scan statistics."""
    total_q = await db.execute(select(func.count(ScanHistory.id)))
    total = total_q.scalar() or 0

    phishing_q = await db.execute(
        select(func.count(ScanHistory.id)).where(
            ScanHistory.verdict.in_(["Phishing Website", "Suspicious Website"])
        )
    )
    phishing_count = phishing_q.scalar() or 0

    legit_count = total - phishing_count

    avg_score_q = await db.execute(select(func.avg(ScanHistory.risk_score)))
    avg_score = round(avg_score_q.scalar() or 0.0, 2)

    avg_time_q = await db.execute(select(func.avg(ScanHistory.response_time_ms)))
    avg_response_time = round(avg_time_q.scalar() or 0.0, 2)

    cached_q = await db.execute(
        select(func.count(ScanHistory.id)).where(ScanHistory.cached == True)
    )
    cached_count = cached_q.scalar() or 0

    # Top targeted domains (by phishing verdict)
    top_domains_q = await db.execute(
        select(ScanHistory.domain, func.count(ScanHistory.id).label("scan_count"))
        .where(ScanHistory.verdict == "Phishing Website")
        .group_by(ScanHistory.domain)
        .order_by(desc("scan_count"))
        .limit(10)
    )
    top_domains = [{"domain": row[0], "count": row[1]} for row in top_domains_q.all()]

    return {
        "total_scans": total,
        "phishing_detected": phishing_count,
        "legitimate_detected": legit_count,
        "phishing_percentage": round((phishing_count / total * 100) if total > 0 else 0, 1),
        "average_risk_score": avg_score,
        "average_response_time_ms": avg_response_time,
        "cache_hit_count": cached_count,
        "cache_hit_rate": round((cached_count / total * 100) if total > 0 else 0, 1),
        "top_phishing_domains": top_domains,
    }


# ─────────────────────────── Domain Rules ───────────────────────────

async def add_domain_rule(db: AsyncSession, domain: str, rule_type: str, reason: str = None) -> DomainRule:
    """Add a new whitelist/blacklist domain rule."""
    # Check if rule already exists
    existing = await db.execute(
        select(DomainRule).where(DomainRule.domain == domain.lower())
    )
    existing_rule = existing.scalar_one_or_none()
    if existing_rule:
        existing_rule.rule_type = rule_type
        existing_rule.reason = reason
        await db.commit()
        await db.refresh(existing_rule)
        return existing_rule

    rule = DomainRule(
        domain=domain.lower(),
        rule_type=rule_type,
        reason=reason,
    )
    db.add(rule)
    await db.commit()
    await db.refresh(rule)
    return rule


async def get_domain_rules(db: AsyncSession, rule_type: Optional[str] = None) -> List[DomainRule]:
    """Get all domain rules, optionally filtered by type."""
    query = select(DomainRule).order_by(desc(DomainRule.created_at))
    if rule_type:
        query = query.where(DomainRule.rule_type == rule_type)
    result = await db.execute(query)
    return list(result.scalars().all())


async def check_domain_rule(db: AsyncSession, domain: str) -> Optional[DomainRule]:
    """Check if a domain has an active whitelist/blacklist rule."""
    result = await db.execute(
        select(DomainRule).where(DomainRule.domain == domain.lower())
    )
    return result.scalar_one_or_none()


async def delete_domain_rule(db: AsyncSession, rule_id: int) -> bool:
    """Delete a domain rule by ID."""
    result = await db.execute(delete(DomainRule).where(DomainRule.id == rule_id))
    await db.commit()
    return result.rowcount > 0


# ─────────────────────────── User Reports ───────────────────────────

async def add_user_report(db: AsyncSession, report_data: dict) -> UserReport:
    """Submit a new false positive/negative incident report."""
    report = UserReport(
        url=report_data["url"],
        report_type=report_data["report_type"],
        user_comment=report_data.get("user_comment"),
        original_verdict=report_data.get("original_verdict"),
        original_risk_score=report_data.get("original_risk_score"),
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return report


async def get_user_reports(db: AsyncSession, skip: int = 0, limit: int = 50) -> List[UserReport]:
    """Get all user reports with pagination."""
    query = select(UserReport).order_by(desc(UserReport.created_at)).offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


# ─────────────────────────── Threat Intel Records ───────────────────

async def store_threat_intel(db: AsyncSession, record_data: dict) -> ThreatIntelRecord:
    """Store a threat intelligence lookup result."""
    record = ThreatIntelRecord(
        url=record_data.get("url"),
        domain=record_data.get("domain", ""),
        provider=record_data.get("provider", ""),
        result=record_data.get("result"),
        is_malicious=record_data.get("is_malicious", False),
        ttl_expires_at=record_data.get("ttl_expires_at"),
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get_cached_threat_intel(
    db: AsyncSession, domain: str, provider: str
) -> Optional[ThreatIntelRecord]:
    """Get cached threat intel for a domain from a specific provider (if not expired)."""
    result = await db.execute(
        select(ThreatIntelRecord)
        .where(ThreatIntelRecord.domain == domain.lower())
        .where(ThreatIntelRecord.provider == provider)
        .where(ThreatIntelRecord.ttl_expires_at > datetime.datetime.utcnow())
        .order_by(desc(ThreatIntelRecord.queried_at))
        .limit(1)
    )
    return result.scalar_one_or_none()
