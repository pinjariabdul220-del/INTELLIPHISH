"""
IntelliPhish Deep Threat Intelligence Lookup Router
Endpoint for multi-provider async threat intelligence queries.
"""
from fastapi import APIRouter, Request, Query
from app.core.threat_intel import deep_threat_intel_lookup
from app.core.limiter import limiter

router = APIRouter()


@router.get("/threat-intel/lookup")
@limiter.limit("10/minute")
async def threat_intel_lookup(
    request: Request,
    url: str = Query(..., description="URL to investigate"),
    domain: str = Query(..., description="Domain to investigate"),
):
    """
    Deep multi-provider threat intelligence lookup.
    Queries VirusTotal v3, AbuseIPDB, URLhaus, and AlienVault OTX concurrently.
    Rate limited to 10 requests/minute.
    """
    result = await deep_threat_intel_lookup(url, domain)
    return result
