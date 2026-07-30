"""
Core Application Configuration Module.
Handles environment variables, database connections, security keys, and CORS settings using Pydantic v2 Settings.
"""

from typing import List, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application Settings class powered by Pydantic BaseSettings.
    Loads variables from system environment or .env file automatically.
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    # General App Settings
    PROJECT_NAME: str = "Enterprise Employee Management System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = Field(default="development", description="development | staging | production")
    DEBUG: bool = Field(default=True, description="Enable debug mode")

    # Security & JWT Token Settings
    SECRET_KEY: str = Field(
        default="e78f9a2b4c1d6e3f5a0b8c4d2e6f1a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f",
        description="JWT Secret Signing Key. Must be 256-bit hexadecimal string in production."
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 Hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7  # 7 Days

    # Primary Database: MySQL Settings
    MYSQL_HOST: str = Field(default="localhost", description="MySQL Host")
    MYSQL_PORT: int = Field(default=3306, description="MySQL Port")
    MYSQL_USER: str = Field(default="root", description="MySQL Username")
    MYSQL_PASSWORD: str = Field(default="root", description="MySQL Password")
    MYSQL_DB: str = Field(default="employee_db", description="MySQL Database Name")
    DATABASE_URL: Union[str, None] = None

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def assemble_db_connection(cls, v: Union[str, None], info) -> str:
        if isinstance(v, str) and v:
            return v
        data = info.data
        user = data.get("MYSQL_USER", "root")
        password = data.get("MYSQL_PASSWORD", "")
        host = data.get("MYSQL_HOST", "localhost")
        port = data.get("MYSQL_PORT", 3306)
        db = data.get("MYSQL_DB", "employee_db")
        return f"mysql+pymysql://{user}:{password}@{host}:{port}/{db}?charset=utf8mb4"

    # Secondary Database: MongoDB Settings
    MONGODB_URL: str = Field(
        default="mongodb://localhost:27017",
        description="MongoDB Connection URI"
    )
    MONGODB_DB_NAME: str = Field(
        default="employee_logs_db",
        description="MongoDB Database Name for Logs & Audit"
    )

    # CORS Configuration
    CORS_ORIGINS: List[str] = Field(
        default=[
            "http://localhost:5173",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "https://employee-management-system.vercel.app"
        ],
        description="List of allowed CORS origins"
    )

    # Upload Directory Settings
    UPLOAD_DIR: str = "static/uploads"
    MAX_UPLOAD_SIZE_MB: int = 5


# Instantiate Global Settings Instance
settings = Settings()
