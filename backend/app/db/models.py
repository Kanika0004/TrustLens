import uuid
from sqlalchemy import Column, DateTime, JSON, String, Float, Integer
from sqlalchemy.sql import func
from .base import Base


class Verification(Base):
    __tablename__ = "verifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    mime_type = Column(String, nullable=False)
    sha256 = Column(String, unique=True, nullable=False)
    phash = Column(String, nullable=True)
    trust_score = Column(Float, nullable=True)
    verdict = Column(String, nullable=True)
    confidence = Column(String, nullable=True)
    report_json = Column(JSON, nullable=True)
    status = Column(String, nullable=False, default="queued")
    error_message = Column(String, nullable=True)
