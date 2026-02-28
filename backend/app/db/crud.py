from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Verification


def create_verification(
    db: Session,
    job_id: str,
    file_name: str,
    file_path: str,
    file_size: int,
    mime_type: str,
    sha256: str,
    status: str,
) -> Verification:
    verification = Verification(
        id=job_id,
        file_name=file_name,
        file_path=file_path,
        file_size=file_size,
        mime_type=mime_type,
        sha256=sha256,
        status=status,
    )
    db.add(verification)
    db.commit()
    db.refresh(verification)
    return verification


def update_verification_status(db: Session, job_id: str, status: str, error_message: str | None = None) -> None:
    verification = db.get(Verification, job_id)
    if not verification:
        return
    verification.status = status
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
) -> None:
    verification = db.get(Verification, job_id)
    if not verification:
        return
    verification.report_json = report_json
    verification.trust_score = trust_score
    verification.verdict = verdict
    verification.confidence = confidence
    verification.phash = phash
    verification.status = "complete"
    db.commit()


def get_verification(db: Session, job_id: str) -> Verification | None:
    return db.get(Verification, job_id)


def list_verifications(db: Session, limit: int) -> list[Verification]:
    stmt = select(Verification).order_by(Verification.created_at.desc()).limit(limit)
    return list(db.execute(stmt).scalars())
