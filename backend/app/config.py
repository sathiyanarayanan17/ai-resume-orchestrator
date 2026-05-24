"""Application configuration from environment variables."""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "resume_orchestrator"
    gemini_api_key: str = ""
    openai_api_key: str = ""
    ai_provider: str = "gemini"
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    from_email: str = ""
    uipath_orchestrator_url: str = ""
    uipath_tenant: str = ""
    uipath_client_id: str = ""
    uipath_client_secret: str = ""
    uipath_folder_id: str = ""
    secret_key: str = "dev-secret-key"
    confidence_threshold: float = 0.7
    auto_reject_threshold: float = 0.3

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
