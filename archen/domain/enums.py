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


# --- 6-Step Operational Workflow State Machine Enums (Blueprint Section 2.1) ---

class WorkflowStage(str, Enum):
    SCREENING = "SCREENING"                     # Step 1: TROPOMI/EMIT anomaly flagged
    CONFIRMATION = "CONFIRMATION"               # Step 2: Checking/waiting for Sentinel-2 high-res pass
    CHALLENGE = "CHALLENGE"                     # Step 3: Wind/albedo falsification & claim rung engine
    HUMAN_REVIEW = "HUMAN_REVIEW"               # Step 4: Mandatory human analyst gate
    ACTION_RECORDED = "ACTION_RECORDED"         # Step 5: External dispatch sent & operator action logged
    FOLLOW_UP = "FOLLOW_UP"                     # Step 6: Monitoring subsequent suitable passes


class ClaimRung(str, Enum):
    ABSTAIN = "ABSTAIN"                         # Insufficient QA, cloud cover > 20%, or wind out of bounds
    RUNG_1_CANDIDATE = "RUNG_1_CANDIDATE"       # Coarse screening anomaly only (TROPOMI)
    RUNG_2_CORROBORATED = "RUNG_2_CORROBORATED" # High-res scene clear + passes wind/albedo challenge
    RUNG_3_QUANTIFIED = "RUNG_3_QUANTIFIED"     # Point-source localized + flux quantified with CI


class AnalystDecision(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    ABSTAINED = "ABSTAINED"
    REJECTED = "REJECTED"


class DeliveryStatus(str, Enum):
    PENDING = "PENDING"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    RETRYING = "RETRYING"


class FollowUpVerdict(str, Enum):
    AWAITING_PASS = "AWAITING_PASS"
    NOT_DETECTED_YET = "NOT_DETECTED_YET"       # "Not detected in N suitable observations"
    VERIFIED_STOPPED = "VERIFIED_STOPPED"       # N >= 3 suitable passes with 0 detections
    DETECTED_AGAIN = "DETECTED_AGAIN"           # Plume still present after reported fix
