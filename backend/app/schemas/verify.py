from pydantic import BaseModel


class VerifyResponse(BaseModel):
    job_id: str
    status: str


class StatusResponse(BaseModel):
    job_id: str
    status: str
    progress: int | None = None
    message: str | None = None
    error_message: str | None = None
