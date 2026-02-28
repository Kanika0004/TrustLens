from datetime import datetime
from pydantic import BaseModel


class ReportResponse(BaseModel):
    report_id: str
    created_at: datetime
    report_version: str
    pipeline_version: str
    file_name: str
    file_size: int
    mime_type: str
    sha256: str
    phash: str
    processing_time_ms: int
    image_properties: dict
    model_versions: list[dict]
    summary: dict
    model_results: dict
    forensic_signals: dict
    evidence: dict
    artifacts: dict
    recommended_actions: list[str]
    signed_by: str
    model_config = {"protected_namespaces": ()}


class HistoryItem(BaseModel):
    id: str
    created_at: datetime
    file_name: str
    trust_score: float | None
    verdict: str | None
    confidence: str | None
    summary: str | None


class HistoryDetail(BaseModel):
    id: str
    created_at: datetime
    status: str
    progress: int | None = None
    stage_message: str | None = None
    error_message: str | None
    report: dict | None
