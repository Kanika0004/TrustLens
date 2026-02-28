from .celery_app import celery_app
from ..db.session import SessionLocal
from ..core.tasks import process_verification


@celery_app.task(name="trustlens.process_verification")
def process_verification_task(job_id: str, source_url: str | None = None, user_notes: str | None = None) -> None:
    db = SessionLocal()
    try:
        process_verification(db, job_id, source_url, user_notes)
    finally:
        db.close()
