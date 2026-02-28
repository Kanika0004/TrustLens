from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TrustLens"
    api_v1_prefix: str = "/api/v1"
    database_url: str = Field(default="sqlite:///./trustlens.db", alias="DATABASE_URL")
    upload_dir: str = Field(default="./uploads", alias="UPLOAD_DIR")
    max_upload_size_mb: int = Field(default=25, alias="MAX_UPLOAD_SIZE_MB")
    allowed_mime_types: str = Field(
        default="image/jpeg,image/png,image/webp,image/tiff",
        alias="ALLOWED_MIME_TYPES",
    )
    cors_origins: str = Field(default="http://localhost:5173,http://127.0.0.1:5173", alias="CORS_ORIGINS")
    rate_limit_per_minute: int = Field(default=30, alias="RATE_LIMIT_PER_MINUTE")
    file_ttl_hours: int = Field(default=24, alias="FILE_TTL_HOURS")
    celery_enabled: bool = Field(default=False, alias="CELERY_ENABLED")
    celery_broker_url: str = Field(default="redis://redis:6379/0", alias="CELERY_BROKER_URL")
    celery_result_backend: str = Field(default="redis://redis:6379/1", alias="CELERY_RESULT_BACKEND")
    lite_mode: bool = Field(default=False, alias="LITE_MODE")
    enable_provenance: bool = Field(default=True, alias="ENABLE_PROVENANCE")
    enable_forensics: bool = Field(default=True, alias="ENABLE_FORENSICS")
    enable_models: bool = Field(default=True, alias="ENABLE_MODELS")
    enable_splicing: bool = Field(default=True, alias="ENABLE_SPLICING")
    max_face_size: int = Field(default=512, alias="MAX_FACE_SIZE")

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def allowed_mime_types_list(self) -> list[str]:
        return [item.strip() for item in self.allowed_mime_types.split(",") if item.strip()]

    @property
    def cors_origins_list(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
