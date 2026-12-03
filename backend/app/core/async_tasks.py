"""
IntelliPhish Asynchronous Background Tasks
Uses FastAPI BackgroundTasks for non-blocking DB logging and deep threat enrichment.
"""
import logging
import datetime
from app.config import settings
from app.database.session import AsyncSessionLocal
from app.database import crud

logger = logging.getLogger("intelliphish.async_tasks")


async def background_log_scan(scan_data: dict):
    """
    Non-blocking background task to log a scan result to the database.
    Runs after the HTTP response has already been sent to the client.
    """
    try:
        async with AsyncSessionLocal() as db:
            await crud.log_scan(db, scan_data)
            logger.info("📝 Scan logged to DB: %s (score: %s)", scan_data.get("url", ""), scan_data.get("risk_score", 0))
    except Exception as e:
        logger.error("Background scan logging failed: %s", str(e))


async def background_deep_enrich(url: str, domain: str):
    """
    Non-blocking background task to perform deep threat intelligence lookup
    across all 4 external providers and store results in the database.
    Runs after the initial fast analysis response has been sent.
    """
    try:
        from app.core.threat_intel import deep_threat_intel_lookup

        result = await deep_threat_intel_lookup(url, domain)

        async with AsyncSessionLocal() as db:
            ttl_expires = datetime.datetime.utcnow() + datetime.timedelta(seconds=settings.THREAT_INTEL_TTL)

            for provider_result in result.get("provider_results", []):
                if provider_result.get("available", False):
                    await crud.store_threat_intel(db, {
                        "url": url,
                        "domain": domain,
                        "provider": provider_result.get("provider", "Unknown"),
                        "result": provider_result,
                        "is_malicious": provider_result.get("is_malicious", False),
                        "ttl_expires_at": ttl_expires,
                    })

            logger.info("🔍 Deep enrichment complete for %s (%d providers responded)",
                        url, len([r for r in result.get("provider_results", []) if r.get("available")]))

    except Exception as e:
        logger.error("Background deep enrichment failed for %s: %s", url, str(e))
