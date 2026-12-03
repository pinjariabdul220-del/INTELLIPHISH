"""
IntelliPhish Resilient Caching Service
Uses Redis when available, automatically falls back to in-memory TTL cache.
Provides transparent get/set interface for URL analysis result caching.
"""
import json
import hashlib
import logging
from typing import Optional

logger = logging.getLogger("intelliphish.cache")

# ─────────────────── Redis / In-Memory Fallback ───────────────────

_redis_client = None
_memory_cache = None
_using_redis = False

# Cache statistics
_stats = {"hits": 0, "misses": 0, "sets": 0}


def _init_cache():
    """Initialize Redis connection or fall back to in-memory cache."""
    global _redis_client, _memory_cache, _using_redis

    try:
        import redis
        from app.config import settings
        _redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=2)
        _redis_client.ping()
        _using_redis = True
        logger.info("✅ Redis cache connected at %s", settings.REDIS_URL)
    except Exception as e:
        logger.warning("⚠️ Redis unavailable (%s), using in-memory TTL cache", str(e))
        from cachetools import TTLCache
        _memory_cache = TTLCache(maxsize=2048, ttl=3600)
        _using_redis = False


def _ensure_initialized():
    """Lazy initialization of cache backend."""
    if _redis_client is None and _memory_cache is None:
        _init_cache()


def _make_key(url: str) -> str:
    """Generate a normalized cache key from a URL."""
    normalized = url.strip().lower().rstrip("/")
    return f"intelliphish:scan:{hashlib.sha256(normalized.encode()).hexdigest()[:24]}"


# ─────────────────── Public Cache Interface ───────────────────

def cache_get(url: str) -> Optional[dict]:
    """
    Retrieve a cached scan result for the given URL.
    Returns parsed dict or None if not cached / expired.
    """
    _ensure_initialized()
    key = _make_key(url)

    try:
        if _using_redis and _redis_client:
            data = _redis_client.get(key)
            if data:
                _stats["hits"] += 1
                return json.loads(data)
        elif _memory_cache is not None:
            data = _memory_cache.get(key)
            if data:
                _stats["hits"] += 1
                return data
    except Exception as e:
        logger.error("Cache GET error: %s", str(e))

    _stats["misses"] += 1
    return None


def cache_set(url: str, value: dict, ttl: int = 3600) -> bool:
    """
    Store a scan result in cache with TTL (default: 1 hour).
    Returns True on success, False on failure.
    """
    _ensure_initialized()
    key = _make_key(url)

    try:
        if _using_redis and _redis_client:
            _redis_client.setex(key, ttl, json.dumps(value, default=str))
            _stats["sets"] += 1
            return True
        elif _memory_cache is not None:
            _memory_cache[key] = value
            _stats["sets"] += 1
            return True
    except Exception as e:
        logger.error("Cache SET error: %s", str(e))

    return False


def cache_invalidate(url: str) -> bool:
    """Remove a specific URL from cache."""
    _ensure_initialized()
    key = _make_key(url)

    try:
        if _using_redis and _redis_client:
            return _redis_client.delete(key) > 0
        elif _memory_cache is not None:
            _memory_cache.pop(key, None)
            return True
    except Exception as e:
        logger.error("Cache INVALIDATE error: %s", str(e))
    return False


def get_cache_stats() -> dict:
    """Return cache performance statistics."""
    _ensure_initialized()
    total = _stats["hits"] + _stats["misses"]
    hit_rate = round((_stats["hits"] / total * 100) if total > 0 else 0, 1)

    cache_size = 0
    try:
        if _using_redis and _redis_client:
            cache_size = _redis_client.dbsize()
        elif _memory_cache is not None:
            cache_size = len(_memory_cache)
    except Exception:
        pass

    return {
        "backend": "redis" if _using_redis else "in-memory",
        "hits": _stats["hits"],
        "misses": _stats["misses"],
        "total_requests": total,
        "hit_rate_percent": hit_rate,
        "sets": _stats["sets"],
        "current_size": cache_size,
    }
