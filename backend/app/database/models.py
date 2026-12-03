"""
IntelliPhish Database ORM Models
Defines all persistent data structures for scan history, domain rules,
user incident reports, and threat intelligence records.
"""
import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, JSON, Enum as SAEnum
)
from sqlalchemy.orm import DeclarativeBase
import enum


class Base(DeclarativeBase):
    """SQLAlchemy declarative base for all models."""
    pass


class RuleType(str, enum.Enum):
    WHITELIST = "WHITELIST"
    BLACKLIST = "BLACKLIST"


class ReportType(str, enum.Enum):
    FALSE_POSITIVE = "FALSE_POSITIVE"
    FALSE_NEGATIVE = "FALSE_NEGATIVE"


class ScanHistory(Base):
    """Records every URL analysis performed by the system."""
    __tablename__ = "scan_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    url = Column(String(2048), nullable=False, index=True)
    domain = Column(String(512), nullable=False, index=True)
    risk_score = Column(Float, nullable=False)
    verdict = Column(String(50), nullable=False)
    risk_category = Column(String(20), nullable=False)
    confidence = Column(Float, nullable=True)
    model_used = Column(String(100), nullable=True)
    threat_intel_match = Column(Boolean, default=False)
    shap_top_features = Column(JSON, nullable=True)
    explanations = Column(JSON, nullable=True)
    response_time_ms = Column(Float, nullable=True)
    cached = Column(Boolean, default=False)
    scanned_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "url": self.url,
            "domain": self.domain,
            "risk_score": self.risk_score,
            "verdict": self.verdict,
            "risk_category": self.risk_category,
            "confidence": self.confidence,
            "model_used": self.model_used,
            "threat_intel_match": self.threat_intel_match,
            "shap_top_features": self.shap_top_features,
            "explanations": self.explanations,
            "response_time_ms": self.response_time_ms,
            "cached": self.cached,
            "scanned_at": self.scanned_at.isoformat() if self.scanned_at else None,
        }


class DomainRule(Base):
    """Whitelist/Blacklist rules for domain-level overrides."""
    __tablename__ = "domain_rules"

    id = Column(Integer, primary_key=True, autoincrement=True)
    domain = Column(String(512), nullable=False, unique=True, index=True)
    rule_type = Column(String(20), nullable=False)  # WHITELIST or BLACKLIST
    reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "domain": self.domain,
            "rule_type": self.rule_type,
            "reason": self.reason,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class UserReport(Base):
    """User-submitted incident reports for false positives/negatives."""
    __tablename__ = "user_reports"

    id = Column(Integer, primary_key=True, autoincrement=True)
    url = Column(String(2048), nullable=False)
    report_type = Column(String(20), nullable=False)  # FALSE_POSITIVE or FALSE_NEGATIVE
    user_comment = Column(Text, nullable=True)
    original_verdict = Column(String(50), nullable=True)
    original_risk_score = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "url": self.url,
            "report_type": self.report_type,
            "user_comment": self.user_comment,
            "original_verdict": self.original_verdict,
            "original_risk_score": self.original_risk_score,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class ThreatIntelRecord(Base):
    """Cached results from external threat intelligence providers."""
    __tablename__ = "threat_intel_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    url = Column(String(2048), nullable=True)
    domain = Column(String(512), nullable=False, index=True)
    provider = Column(String(50), nullable=False)  # VT, AbuseIPDB, URLhaus, OTX
    result = Column(JSON, nullable=True)
    is_malicious = Column(Boolean, default=False)
    queried_at = Column(DateTime, default=datetime.datetime.utcnow)
    ttl_expires_at = Column(DateTime, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "url": self.url,
            "domain": self.domain,
            "provider": self.provider,
            "result": self.result,
            "is_malicious": self.is_malicious,
            "queried_at": self.queried_at.isoformat() if self.queried_at else None,
            "ttl_expires_at": self.ttl_expires_at.isoformat() if self.ttl_expires_at else None,
        }
