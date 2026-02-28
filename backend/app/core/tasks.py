from sqlalchemy.orm import Session
from .config import get_settings
from .storage import compute_phash
from ..db.crud import get_verification, update_verification_report, update_verification_status
from ..pipeline.pipeline import run_pipeline


def process_verification(db: Session, job_id: str, source_url: str | None, user_notes: str | None) -> None:
    settings = get_settings()
    verification = get_verification(db, job_id)
    if not verification:
        return
    update_verification_status(db, job_id, "running", progress=5, stage_message="Queued for analysis")
    try:
        update_verification_status(db, job_id, "running", progress=10, stage_message="Computing hashes")
        phash = compute_phash(verification.file_path)
        update_verification_status(db, job_id, "running", progress=20, stage_message="Running detection pipeline")
        report = run_pipeline(
            job_id=job_id,
            file_path=verification.file_path,
            file_name=verification.file_name,
            file_size=verification.file_size,
            mime_type=verification.mime_type,
            sha256=verification.sha256,
            phash=phash,
            source_url=source_url,
            user_notes=user_notes,
            pipeline_version="1.0-mvp",
            progress_callback=lambda progress, message: update_verification_status(
                db,
                job_id,
                "running",
                progress=progress,
                stage_message=message,
            ),
        )
        summary = report["summary"]
        update_verification_report(
            db,
            job_id,
            report_json=report,
            trust_score=summary["trust_score"],
            verdict=summary["verdict"],
            confidence=summary["confidence"],
            phash=phash,
            artifact_paths=report.get("artifacts"),
        )
    except Exception as exc:
        update_verification_status(db, job_id, "failed", progress=100, error_message=str(exc))
