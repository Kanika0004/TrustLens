import uuid
from pathlib import Path
from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Request, UploadFile
from sqlalchemy.orm import Session
from ..core.config import get_settings
from ..core.security import rate_limiter
from ..core.storage import cleanup_expired_uploads, get_image_properties, save_upload, validate_image_format
from ..core.tasks import process_verification
from ..db.crud import create_verification, get_verification, list_verifications
from ..db.session import SessionLocal
from ..schemas.report import HistoryDetail, HistoryItem
from ..schemas.verify import StatusResponse, VerifyResponse
from ..workers.tasks import process_verification_task


router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_background_verification(job_id: str, source_url: str | None, user_notes: str | None) -> None:
    db = SessionLocal()
    try:
        process_verification(db, job_id, source_url, user_notes)
    finally:
        db.close()


def _enqueue_analysis(
    background_tasks: BackgroundTasks,
    db: Session,
    job_id: str,
    source_url: str | None,
    user_notes: str | None,
    sync: bool,
):
    if sync:
        process_verification(db, job_id, source_url, user_notes)
        verification = get_verification(db, job_id)
        if not verification or not verification.report_json:
            raise HTTPException(status_code=500, detail="Verification failed")
        return verification.report_json
    settings = get_settings()
    if settings.celery_enabled:
        process_verification_task.delay(job_id, source_url, user_notes)
    else:
        background_tasks.add_task(run_background_verification, job_id, source_url, user_notes)
    return VerifyResponse(job_id=job_id, status="queued")


@router.post("/verify/image")
async def verify_image(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    source_url: str | None = Form(default=None),
    user_notes: str | None = Form(default=None),
    sync: bool = False,
    db: Session = Depends(get_db),
):
    rate_limiter.enforce(request)
    settings = get_settings()
    if file.content_type not in settings.allowed_mime_types_list:
        raise HTTPException(status_code=415, detail="Unsupported media type")
    job_id = str(uuid.uuid4())
    try:
        file_path, file_size, sha256, mime_type = save_upload(file, job_id)
    except ValueError as exc:
        raise HTTPException(status_code=413, detail=str(exc))
    try:
        image_format = validate_image_format(file_path)
    except ValueError as exc:
        Path(file_path).unlink(missing_ok=True)
        raise HTTPException(status_code=415, detail=str(exc))
    if image_format not in {"JPEG", "PNG", "WEBP", "TIFF"}:
        Path(file_path).unlink(missing_ok=True)
        raise HTTPException(status_code=415, detail="Unsupported image format")
    image_properties = get_image_properties(file_path)
    create_verification(
        db=db,
        job_id=job_id,
        file_name=file.filename or f"{job_id}",
        file_path=file_path,
        file_size=file_size,
        mime_type=mime_type,
        width=image_properties["width"],
        height=image_properties["height"],
        color_mode=image_properties["color_mode"],
        image_format=image_properties["format"],
        sha256=sha256,
        status="queued",
    )
    return _enqueue_analysis(background_tasks, db, job_id, source_url, user_notes, sync)


@router.post("/analyze")
async def analyze_image(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    source_url: str | None = Form(default=None),
    user_notes: str | None = Form(default=None),
    sync: bool = False,
    db: Session = Depends(get_db),
):
    return await verify_image(request, background_tasks, file, source_url, user_notes, sync, db)


@router.get("/verify/status/{job_id}", response_model=StatusResponse)
def verify_status(
    request: Request,
    job_id: str,
    db: Session = Depends(get_db),
):
    rate_limiter.enforce(request)
    verification = get_verification(db, job_id)
    if not verification:
        raise HTTPException(status_code=404, detail="Job not found")
    return StatusResponse(
        job_id=job_id,
        status=verification.status,
        progress=verification.progress,
        message=verification.stage_message,
        error_message=verification.error_message,
    )


@router.get("/analyze/{job_id}/status", response_model=StatusResponse)
def analyze_status(
    request: Request,
    job_id: str,
    db: Session = Depends(get_db),
):
    return verify_status(request, job_id, db)


@router.get("/verify/report/{job_id}")
def verify_report(
    request: Request,
    job_id: str,
    db: Session = Depends(get_db),
):
    rate_limiter.enforce(request)
    verification = get_verification(db, job_id)
    if not verification or not verification.report_json:
        raise HTTPException(status_code=404, detail="Report not available")
    return verification.report_json


@router.get("/analyze/{job_id}/result")
def analyze_result(
    request: Request,
    job_id: str,
    db: Session = Depends(get_db),
):
    return verify_report(request, job_id, db)


@router.get("/history", response_model=list[HistoryItem])
def history(
    request: Request,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    rate_limiter.enforce(request)
    cleanup_expired_uploads()
    items = list_verifications(db, limit=limit)
    response = []
    for item in items:
        summary = None
        if item.report_json and "summary" in item.report_json:
            summary = item.report_json["summary"].get("verdict")
        response.append(
            HistoryItem(
                id=item.id,
                created_at=item.created_at,
                file_name=item.file_name,
                trust_score=item.trust_score,
                verdict=item.verdict,
                confidence=item.confidence,
                summary=summary,
            )
        )
    return response


@router.get("/history/{job_id}", response_model=HistoryDetail)
def history_detail(
    request: Request,
    job_id: str,
    db: Session = Depends(get_db),
):
    rate_limiter.enforce(request)
    verification = get_verification(db, job_id)
    if not verification:
        raise HTTPException(status_code=404, detail="Record not found")
    return HistoryDetail(
        id=verification.id,
        created_at=verification.created_at,
        status=verification.status,
        progress=verification.progress,
        stage_message=verification.stage_message,
        error_message=verification.error_message,
        report=verification.report_json,
    )

