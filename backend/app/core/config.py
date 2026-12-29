from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import model_validator
from typing import Literal

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    jwt_secret: str
    demo_email: str
    demo_password_hash: str
    access_token_minutes: int = 15
    refresh_token_days: int = 7
    cookie_secure: bool = False
    frontend_origin: str = "http://localhost:5173"
    app_env: str = "production"  # safe default
    mock_error: Literal["", "expired_token", "insufficient_permissions",
                        "rate_limit_reached", "data_unavailable"] = ""

    @model_validator(mode="after")
    def validate_environment_settings(self):
        if self.mock_error and self.app_env != "development":
            raise ValueError("MOCK_ERROR is only allowed in development")
        if self.app_env != "development":
            if not self.cookie_secure:
                raise ValueError("COOKIE_SECURE must be True outside development")
            if len(self.jwt_secret) < 32:
                raise ValueError("JWT_SECRET must be at least 32 characters outside development")
        return self

settings = Settings()