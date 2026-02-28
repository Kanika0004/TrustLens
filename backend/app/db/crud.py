from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Analysis


def create_verification(
    db: Session,
    job_id: str,
    file_name: str,
    file_path: str,
    file_size: int,
    mime_type: str,
    width: int | None,
    height: int | None,
    color_mode: str | None,
    image_format: str | None,
    sha256: str,
    status: str,
) -> Analysis:
    verification = Analysis(
        id=job_id,
        file_name=file_name,
        file_path=file_path,
        file_size=file_size,
        mime_type=mime_type,
        width=width,
        height=height,
        color_mode=color_mode,
        image_format=image_format,
        sha256=sha256,
        status=status,
    )
    db.add(verification)
    db.commit()
    db.refresh(verification)
    return verification


def update_verification_status(
    db: Session,
    job_id: str,
    status: str,
    progress: int | None = None,
    stage_message: str | None = None,
    error_message: str | None = None,
) -> None:
    verification = db.get(Analysis, job_id)
    if not verification:
        return
    verification.status = status
    if progress is not None:
        verification.progress = progress
    if stage_message is not None:
        verification.stage_message = stage_message
    verification.error_message = error_message
    db.commit()


def update_verification_report(
    db: Session,
    job_id: str,
    report_json: dict,
    trust_score: float,
    verdict: str,
    confidence: str,
    phash: str,
    artifact_paths: dict | None,
) -> None:
    verification = db.get(Analysis, job_id)
    if not verification:
        return
    verification.report_json = report_json
    verification.trust_score = trust_score
    verification.verdict = verdict
    verification.confidence = confidence
    verification.phash = phash
    verification.artifact_paths = artifact_paths
    verification.status = "complete"
    verification.progress = 100
    db.commit()


def get_verification(db: Session, job_id: str) -> Analysis | None:
    return db.get(Analysis, job_id)


def list_verifications(db: Session, limit: int) -> list[Analysis]:
    stmt = select(Analysis).order_by(Analysis.created_at.desc()).limit(limit)
    return list(db.execute(stmt).scalars())
