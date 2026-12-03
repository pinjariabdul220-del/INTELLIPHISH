"""
IntelliPhish API Rate Limiter
Uses slowapi to enforce per-IP rate limits on sensitive endpoints.
"""
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request
from fastapi.responses import JSONResponse
from app.config import settings

# Create limiter instance (key_func extracts client IP)
limiter = Limiter(key_func=get_remote_address, default_limits=[settings.RATE_LIMIT])


async def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    """Custom handler for 429 Too Many Requests."""
    return JSONResponse(
        status_code=429,
        content={
            "error": "Rate limit exceeded",
            "detail": f"You have exceeded the API rate limit of {settings.RATE_LIMIT}. Please wait before trying again.",
            "retry_after_seconds": 60,
        },
    )
