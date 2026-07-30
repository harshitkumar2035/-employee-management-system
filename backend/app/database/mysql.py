"""
Primary Database Connection Manager - MySQL (via SQLAlchemy 2.0 ORM).
Handles connection pooling, engine initialization, session lifecycle, and dependency injection for FastAPI.
"""

from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.core.config import settings
from app.core.logging import logger

# Create SQLAlchemy Database Engine with Connection Pooling
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Automatic stale connection checks
    pool_size=10,        # Maximum number of permanent connections
    max_overflow=20,     # Maximum additional temporary connections
    echo=False           # Disable raw SQL log output (handled by logger)
)

# SessionFactory for creating new database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base Declarative Model Class for SQLAlchemy Models
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI Dependency that yields a SQLAlchemy database session per request,
    and guarantees automatic session cleanup/closure.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_mysql_db():
    """
    Initializes MySQL database tables according to SQLAlchemy metadata.
    Should be invoked on application startup.
    """
    try:
        logger.info("Initializing MySQL Database tables...")
        Base.metadata.create_all(bind=engine)
        logger.info("MySQL Database tables created/verified successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize MySQL Database: {str(e)}")
        raise e