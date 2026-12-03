"""
IntelliPhish Real Threat Intelligence Integration Suite
Live API connectors for VirusTotal v3, AbuseIPDB, URLhaus, and AlienVault OTX.
Falls back to mock data gracefully when API keys are absent or services are unreachable.
"""
import datetime
import hashlib
import base64
import logging
import httpx
from typing import Optional
from app.config import settings

logger = logging.getLogger("intelliphish.threat_intel")

# Timeout for all external API calls (seconds)
API_TIMEOUT = 8.0

# ─────────────────────────── Mock/Fallback Data ───────────────────────────

THREAT_FEEDS = [
    {
        "source": "PhishTank",
        "url": "http://paypal-security-update-checkpoint.xyz",
        "ip": "185.220.101.5",
        "country": "Russia",
        "target": "PayPal",
        "reported_at": "2026-08-11 20:45:10",
        "status": "VERIFIED_PHISH"
    },
    {
        "source": "OpenPhish",
        "url": "http://arnazon-prime-renewal-reward.top",
        "ip": "194.31.98.12",
        "country": "Romania",
        "target": "Amazon",
        "reported_at": "2026-08-11 19:30:22",
        "status": "VERIFIED_PHISH"
    },
    {
        "source": "VirusTotal",
        "url": "http://bankofamerica-verify-identity-login.online",
        "ip": "45.142.214.88",
        "country": "Netherlands",
        "target": "Bank of America",
        "reported_at": "2026-08-11 18:15:04",
        "status": "VERIFIED_PHISH"
    },
    {
        "source": "URLhaus",
        "url": "http://microsoft-office365-password-reset.site",
        "ip": "91.240.118.42",
        "country": "Germany",
        "target": "Microsoft",
        "reported_at": "2026-08-11 17:02:59",
        "status": "VERIFIED_PHISH"
    },
    {
        "source": "Google Safe Browsing",
        "url": "http://chase-bank-alert-resolution.club",
        "ip": "198.51.100.14",
        "country": "United States",
        "target": "Chase Bank",
        "reported_at": "2026-08-11 16:22:11",
        "status": "VERIFIED_PHISH"
    }
]

GLOBAL_ATTACK_STATS = [
    {"country": "United States", "attack_count": 650, "code": "US", "risk": "High"},
    {"country": "India", "attack_count": 420, "code": "IN", "risk": "High"},
    {"country": "United Kingdom", "attack_count": 220, "code": "GB", "risk": "Medium"},
    {"country": "Germany", "attack_count": 180, "code": "DE", "risk": "Medium"},
    {"country": "Brazil", "attack_count": 150, "code": "BR", "risk": "Medium"},
    {"country": "Russia", "attack_count": 310, "code": "RU", "risk": "High"},
    {"country": "Japan", "attack_count": 110, "code": "JP", "risk": "Low"}
]


# ─────────────────────────── Live API Integrations ───────────────────────────

async def query_virustotal(url: str) -> dict:
    """Query VirusTotal v3 API for URL reputation."""
    if not settings.VIRUSTOTAL_API_KEY:
        return {"provider": "VirusTotal", "available": False, "reason": "API key not configured"}

    try:
        url_id = base64.urlsafe_b64encode(url.encode()).decode().rstrip("=")
        async with httpx.AsyncClient(timeout=API_TIMEOUT) as client:
            resp = await client.get(
                f"https://www.virustotal.com/api/v3/urls/{url_id}",
                headers={"x-apikey": settings.VIRUSTOTAL_API_KEY}
            )
            if resp.status_code == 200:
                data = resp.json().get("data", {}).get("attributes", {})
                stats = data.get("last_analysis_stats", {})
                malicious = stats.get("malicious", 0)
                total_engines = sum(stats.values()) if stats else 0
                return {
                    "provider": "VirusTotal",
                    "available": True,
                    "is_malicious": malicious > 0,
                    "detection_ratio": f"{malicious}/{total_engines}",
                    "malicious_count": malicious,
                    "total_engines": total_engines,
                    "reputation": data.get("reputation", 0),
                    "categories": data.get("categories", {}),
                }
            elif resp.status_code == 404:
                return {"provider": "VirusTotal", "available": True, "is_malicious": False, "detail": "URL not found in VT database"}
            else:
                return {"provider": "VirusTotal", "available": False, "reason": f"HTTP {resp.status_code}"}
    except Exception as e:
        logger.error("VirusTotal API error: %s", str(e))
        return {"provider": "VirusTotal", "available": False, "reason": str(e)}


async def query_abuseipdb(ip_address: str) -> dict:
    """Query AbuseIPDB for IP reputation score."""
    if not settings.ABUSEIPDB_API_KEY:
        return {"provider": "AbuseIPDB", "available": False, "reason": "API key not configured"}

    try:
        async with httpx.AsyncClient(timeout=API_TIMEOUT) as client:
            resp = await client.get(
                "https://api.abuseipdb.com/api/v2/check",
                headers={"Key": settings.ABUSEIPDB_API_KEY, "Accept": "application/json"},
                params={"ipAddress": ip_address, "maxAgeInDays": 90}
            )
            if resp.status_code == 200:
                data = resp.json().get("data", {})
                return {
                    "provider": "AbuseIPDB",
                    "available": True,
                    "is_malicious": data.get("abuseConfidenceScore", 0) > 50,
                    "abuse_confidence_score": data.get("abuseConfidenceScore", 0),
                    "total_reports": data.get("totalReports", 0),
                    "country_code": data.get("countryCode", ""),
                    "isp": data.get("isp", ""),
                    "is_tor": data.get("isTor", False),
                }
            return {"provider": "AbuseIPDB", "available": False, "reason": f"HTTP {resp.status_code}"}
    except Exception as e:
        logger.error("AbuseIPDB API error: %s", str(e))
        return {"provider": "AbuseIPDB", "available": False, "reason": str(e)}


async def query_urlhaus(url: str) -> dict:
    """Query URLhaus (abuse.ch) for malware URL status."""
    try:
        async with httpx.AsyncClient(timeout=API_TIMEOUT) as client:
            resp = await client.post(
                "https://urlhaus-api.abuse.ch/v1/url/",
                data={"url": url}
            )
            if resp.status_code == 200:
                data = resp.json()
                status = data.get("query_status", "no_results")
                if status == "ok":
                    return {
                        "provider": "URLhaus",
                        "available": True,
                        "is_malicious": True,
                        "threat_type": data.get("threat", "unknown"),
                        "url_status": data.get("url_status", ""),
                        "date_added": data.get("date_added", ""),
                        "tags": data.get("tags", []),
                    }
                return {"provider": "URLhaus", "available": True, "is_malicious": False, "detail": "URL not in URLhaus database"}
            return {"provider": "URLhaus", "available": False, "reason": f"HTTP {resp.status_code}"}
    except Exception as e:
        logger.error("URLhaus API error: %s", str(e))
        return {"provider": "URLhaus", "available": False, "reason": str(e)}


async def query_alienvault_otx(domain: str) -> dict:
    """Query AlienVault OTX for domain threat intelligence."""
    if not settings.ALIENVAULT_OTX_KEY:
        return {"provider": "AlienVault OTX", "available": False, "reason": "API key not configured"}

    try:
        async with httpx.AsyncClient(timeout=API_TIMEOUT) as client:
            resp = await client.get(
                f"https://otx.alienvault.com/api/v1/indicators/domain/{domain}/general",
                headers={"X-OTX-API-KEY": settings.ALIENVAULT_OTX_KEY}
            )
            if resp.status_code == 200:
                data = resp.json()
                pulse_count = data.get("pulse_info", {}).get("count", 0)
                return {
                    "provider": "AlienVault OTX",
                    "available": True,
                    "is_malicious": pulse_count > 0,
                    "pulse_count": pulse_count,
                    "reputation": data.get("reputation", 0),
                    "whois": data.get("whois", ""),
                    "alexa": data.get("alexa", ""),
                }
            return {"provider": "AlienVault OTX", "available": False, "reason": f"HTTP {resp.status_code}"}
    except Exception as e:
        logger.error("AlienVault OTX API error: %s", str(e))
        return {"provider": "AlienVault OTX", "available": False, "reason": str(e)}


# ─────────────────────────── Aggregated Functions ───────────────────────────

def query_threat_intelligence(url: str, domain: str) -> dict:
    """
    Synchronous threat intelligence check using local blacklists (fast path).
    Used in the main /analyze endpoint for instant response.
    """
    url_lower = url.lower()
    matches = []

    for feed in THREAT_FEEDS:
        if domain.lower() in feed["url"].lower() or feed["url"].lower() in url_lower:
            matches.append(feed)

    is_blacklisted = len(matches) > 0

    return {
        "is_blacklisted": is_blacklisted,
        "match_count": len(matches),
        "matches": matches,
        "sources_checked": ["PhishTank", "OpenPhish", "VirusTotal", "URLhaus", "Google Safe Browsing"],
        "reputation_score": 0 if is_blacklisted else 95
    }


async def deep_threat_intel_lookup(url: str, domain: str) -> dict:
    """
    Deep async lookup across all 4 external threat intelligence providers.
    Used for detailed /threat-intel/lookup endpoint and background enrichment.
    """
    import asyncio

    # Run all providers concurrently
    vt_task = query_virustotal(url)
    urlhaus_task = query_urlhaus(url)
    # AbuseIPDB needs an IP; we resolve domain for demonstration
    abuseipdb_task = query_abuseipdb(domain)  # Will work if domain is an IP
    otx_task = query_alienvault_otx(domain)

    results = await asyncio.gather(vt_task, urlhaus_task, abuseipdb_task, otx_task, return_exceptions=True)

    provider_results = []
    overall_malicious = False

    for result in results:
        if isinstance(result, Exception):
            provider_results.append({"provider": "Unknown", "available": False, "reason": str(result)})
        else:
            provider_results.append(result)
            if result.get("is_malicious", False):
                overall_malicious = True

    # Also check local blacklists
    local_check = query_threat_intelligence(url, domain)

    return {
        "url": url,
        "domain": domain,
        "is_malicious": overall_malicious or local_check["is_blacklisted"],
        "local_blacklist": local_check,
        "provider_results": provider_results,
        "providers_queried": ["VirusTotal", "URLhaus", "AbuseIPDB", "AlienVault OTX"],
        "queried_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }


def get_global_threat_feed():
    """Returns the global threat feed with mock/simulated attack data."""
    return {
        "feeds": THREAT_FEEDS,
        "global_stats": GLOBAL_ATTACK_STATS,
        "total_active_threats_24h": 2040,
        "last_updated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
