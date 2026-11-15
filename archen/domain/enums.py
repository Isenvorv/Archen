"""Domain enumerations for Archen Live."""
from enum import Enum


class Provider(str, Enum):
    CDSE = "CDSE"
    NASA = "NASA"
    ECMWF = "ECMWF"
    SYNTHETIC = "SYNTHETIC"


class IngestionStatus(str, Enum):
    DISCOVERED = "DISCOVERED"
    DOWNLOADED = "DOWNLOADED"
    PARSED = "PARSED"
    INDEXED = "INDEXED"
    SUPERSEDED = "SUPERSEDED"
    FAILED = "FAILED"


class Verdict(str, Enum):
    VERIFIED = "VERIFIED"
    KILLED_ARTIFACT = "KILLED_ARTIFACT"
    ABSTAIN = "ABSTAIN"


class ClaimLevel(str, Enum):
    REGIONAL_ANOMALY = "REGIONAL_ANOMALY"
    POINT_SOURCE_CONFIRMED = "POINT_SOURCE_CONFIRMED"
    ABSTAIN_LOW_QA = "ABSTAIN_LOW_QA"
    ABSTAIN_CALM_WIND = "ABSTAIN_CALM_WIND"
    KILLED_ARTIFACT = "KILLED_ARTIFACT"


class CaseStatus(str, Enum):
    NEW = "NEW"
    INVESTIGATING = "INVESTIGATING"
    ACTION_REPORTED = "ACTION_REPORTED"
    RE_OBSERVED = "RE_OBSERVED"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"


class AlertStatus(str, Enum):
    PENDING = "PENDING"
    CLAIMED = "CLAIMED"
    SENT = "SENT"
    FAILED = "FAILED"
