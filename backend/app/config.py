"""
IntelliPhish Enterprise Configuration Module
Loads environment variables from .env with sensible defaults.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from backend root
_env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_env_path)


class Settings:
    """Central configuration for all enterprise backend services."""

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./intelliphish.db")

    # Redis Cache
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    # Rate Limiting
    RATE_LIMIT: str = os.getenv("RATE_LIMIT", "30/minute")

    # Threat Intelligence API Keys
    VIRUSTOTAL_API_KEY: str = os.getenv("VIRUSTOTAL_API_KEY", "")
    ABUSEIPDB_API_KEY: str = os.getenv("ABUSEIPDB_API_KEY", "")
    ALIENVAULT_OTX_KEY: str = os.getenv("ALIENVAULT_OTX_KEY", "")

    # Cache TTL (seconds)
    CACHE_TTL: int = int(os.getenv("CACHE_TTL", "3600"))  # 1 hour default

    # Threat Intel Cache TTL (seconds)
    THREAT_INTEL_TTL: int = int(os.getenv("THREAT_INTEL_TTL", "1800"))  # 30 min default


settings = Settings()
