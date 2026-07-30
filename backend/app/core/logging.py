"""
Structured Logging Module.
Configures Python logging for dev and production environments with formatted output.
"""

import sys
import logging
from app.core.config import settings


def setup_logging() -> logging.Logger:
    """
    Configures application root logger with standard formatting.
    Outputs structured log messages to stdout.
    """
    log_level = logging.DEBUG if settings.DEBUG else logging.INFO

    # Custom log format string
    log_format = (
        "[%(asctime)s] [%(levelname)s] [%(name)s:%(lineno)d] - %(message)s"
    )
    date_format = "%Y-%m-%d %H:%M:%S"

    # Configure root logger
    logging.basicConfig(
        level=log_level,
        format=log_format,
        datefmt=date_format,
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )

    logger = logging.getLogger("ems_backend")
    logger.info(f"Logging initialized in {settings.ENVIRONMENT} mode (Level: {logging.getLevelName(log_level)})")
    return logger


logger = setup_logging()
