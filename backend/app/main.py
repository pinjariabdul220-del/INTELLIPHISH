"""
IntelliPhish AI API Engine - Enterprise Edition
Multi-Layer Explainable AI Phishing Detection & Prevention System with
Database persistence, Redis caching, rate limiting, and threat intelligence.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.config import settings
from app.core.limiter import limiter, rate_limit_exceeded_handler
from app.database.session import init_db
from app.routers import (
    analyze, threats, models_info, qr, email, assistant,
    history, rules, reports, threat_intel_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup & shutdown lifecycle."""
    # Startup: Initialize database tables
    await init_db()
    print("[+] IntelliPhish Enterprise Engine initialized")
    print(f"   [-] Database: {settings.DATABASE_URL}")
    print(f"   [-] Rate Limit: {settings.RATE_LIMIT}")
    print(f"   [-] VirusTotal: {'Configured' if settings.VIRUSTOTAL_API_KEY else 'Not configured (using fallback)'}")
    print(f"   [-] AbuseIPDB:  {'Configured' if settings.ABUSEIPDB_API_KEY else 'Not configured (using fallback)'}")
    print(f"   [-] AlienVault: {'Configured' if settings.ALIENVAULT_OTX_KEY else 'Not configured (using fallback)'}")
    yield
    # Shutdown: cleanup if needed
    print("[*] IntelliPhish Engine shutting down")


app = FastAPI(
    title="IntelliPhish AI API Engine",
    description="Multi-Layer Explainable AI Phishing Detection & Prevention System API - Enterprise Edition",
    version="2.0.0",
    lifespan=lifespan,
)

# Rate limiter state
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# Enable CORS for Next.js frontend & Chrome Extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────── API Routers ───────────────────
# Original routers
app.include_router(analyze.router, prefix="/api/v1", tags=["Analysis & XAI"])
app.include_router(threats.router, prefix="/api/v1", tags=["Threat Intelligence"])
app.include_router(models_info.router, prefix="/api/v1", tags=["Model Benchmarks"])
app.include_router(qr.router, prefix="/api/v1", tags=["QR Analysis"])
app.include_router(email.router, prefix="/api/v1", tags=["Email Analysis"])
app.include_router(assistant.router, prefix="/api/v1", tags=["AI Threat Assistant"])

# Enterprise routers
app.include_router(history.router, prefix="/api/v1", tags=["Scan History & Analytics"])
app.include_router(rules.router, prefix="/api/v1", tags=["Domain Whitelist/Blacklist"])
app.include_router(reports.router, prefix="/api/v1", tags=["Incident Reports"])
app.include_router(threat_intel_router.router, prefix="/api/v1", tags=["Deep Threat Intelligence"])


@app.get("/")
def root():
    return {
        "status": "online",
        "system": "IntelliPhish Multi-Layer AI Engine",
        "version": "2.0.0",
        "edition": "Enterprise",
        "documentation": "/docs",
        "features": [
            "Multi-Layer ML Analysis with SHAP Explainability",
            "Async Database Persistence (SQLite/PostgreSQL)",
            "Redis/In-Memory URL Caching (1hr TTL)",
            "API Rate Limiting (per-IP)",
            "Domain Whitelist/Blacklist Rules",
            "User Incident Reports",
            "Deep Threat Intelligence (VirusTotal, AbuseIPDB, URLhaus, AlienVault OTX)",
            "Background Task Enrichment",
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
