"""
IntelliPhish URL Analysis Router (Enterprise Edition)
Enhanced with caching, rate limiting, domain rules, DB logging, and background enrichment.
"""
import time
# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException, Request, Depends, BackgroundTasks
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.ml_engine import analyze_url_with_explainability
from app.core.threat_intel import query_threat_intelligence
from app.core.cache import cache_get, cache_set, get_cache_stats
from app.core.limiter import limiter
from app.core.async_tasks import background_log_scan, background_deep_enrich
from app.database.session import get_db
from app.database import crud

router = APIRouter()


class URLScanRequest(BaseModel):
    url: str
    html_content: Optional[str] = None


@router.post("/analyze")
@limiter.limit("30/minute")
async def analyze_url(
    req: URLScanRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """
    Analyze a URL for phishing indicators with multi-layer ML + XAI.
    Features: Cache lookup → Domain rules → ML analysis → Threat intel →
              Background DB logging → Background deep enrichment.
    """
    if not req.url:
        raise HTTPException(status_code=400, detail="URL parameter is required")

    start_time = time.time()

    # 1. Check cache first (instant response for repeated URLs)
    cached_result = cache_get(req.url)
    if cached_result:
        cached_result["cached"] = True
        cached_result["response_time_ms"] = round((time.time() - start_time) * 1000, 2)
        return cached_result

    # 2. Check domain whitelist/blacklist rules
    from app.core.feature_extractor import extract_features
    # pyrefly: ignore [missing-import]
    import tldextract
    extracted = tldextract.extract(req.url)
    domain = extracted.registered_domain or extracted.domain

    rule = await crud.check_domain_rule(db, domain)
    if rule:
        if rule.rule_type == "WHITELIST":
            result = {
                "url": req.url,
                "domain": domain,
                "verdict": "Legitimate Website",
                "risk_score": 2.0,
                "risk_category": "SAFE",
                "confidence": 0.99,
                "model_used": "Domain Whitelist Override",
                "explanations": [f"Domain '{domain}' is on the trusted whitelist: {rule.reason or 'Verified safe'}"],
                "shap_contributions": [],
                "raw_features": {},
                "threat_intelligence": {"is_blacklisted": False, "matches": [], "sources_checked": []},
                "domain_rule": rule.to_dict(),
                "cached": False,
                "response_time_ms": round((time.time() - start_time) * 1000, 2),
            }
            cache_set(req.url, result)
            background_tasks.add_task(background_log_scan, {**result, "threat_intel_match": False})
            return result

        elif rule.rule_type == "BLACKLIST":
            result = {
                "url": req.url,
                "domain": domain,
                "verdict": "Phishing Website",
                "risk_score": 99.0,
                "risk_category": "CRITICAL",
                "confidence": 0.99,
                "model_used": "Domain Blacklist Override",
                "explanations": [f"Domain '{domain}' is on the blacklist: {rule.reason or 'Known threat'}"],
                "shap_contributions": [],
                "raw_features": {},
                "threat_intelligence": {"is_blacklisted": True, "matches": [], "sources_checked": []},
                "domain_rule": rule.to_dict(),
                "cached": False,
                "response_time_ms": round((time.time() - start_time) * 1000, 2),
            }
            cache_set(req.url, result)
            background_tasks.add_task(background_log_scan, {**result, "threat_intel_match": True})
            return result

    # 3. Run ML analysis engine
    analysis = analyze_url_with_explainability(req.url, req.html_content)

    # 4. Local threat intelligence check (synchronous fast path)
    threat_intel = query_threat_intelligence(req.url, analysis["domain"])

    if threat_intel["is_blacklisted"]:
        analysis["risk_score"] = min(99.0, analysis["risk_score"] + 25.0)
        analysis["verdict"] = "Phishing Website"
        analysis["risk_category"] = "CRITICAL"
        analysis["explanations"].insert(
            0,
            f"URL is flagged on active threat intelligence blacklists ({', '.join(t['source'] for t in threat_intel['matches'])})."
        )

    analysis["threat_intelligence"] = threat_intel
    analysis["cached"] = False
    analysis["response_time_ms"] = round((time.time() - start_time) * 1000, 2)

    # 5. Cache the result
    cache_set(req.url, analysis)

    # 6. Background: log scan to database
    scan_log_data = {
        "url": analysis["url"],
        "domain": analysis["domain"],
        "risk_score": analysis["risk_score"],
        "verdict": analysis["verdict"],
        "risk_category": analysis["risk_category"],
        "confidence": analysis.get("confidence"),
        "model_used": analysis.get("model_used"),
        "threat_intel_match": threat_intel["is_blacklisted"],
        "shap_top_features": analysis.get("shap_contributions", [])[:5],
        "explanations": analysis.get("explanations", []),
        "response_time_ms": analysis["response_time_ms"],
        "cached": False,
    }
    background_tasks.add_task(background_log_scan, scan_log_data)

    # 7. Background: deep threat intelligence enrichment
    background_tasks.add_task(background_deep_enrich, req.url, analysis["domain"])

    return analysis


@router.get("/explain")
@limiter.limit("30/minute")
async def explain_url(request: Request, url: str):
    """Get SHAP explainability breakdown for a URL."""
    analysis = analyze_url_with_explainability(url)
    return {
        "url": url,
        "risk_score": analysis["risk_score"],
        "category": analysis["risk_category"],
        "shap_features": analysis["shap_contributions"],
        "natural_language_explanations": analysis["explanations"]
    }


@router.get("/cache/stats")
async def cache_statistics():
    """Get cache performance statistics (hit rate, backend type, size)."""
    return get_cache_stats()
