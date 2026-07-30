"""
Custom Enterprise Application Exceptions and Exception Handling Logic.
Provides standardized API error responses across all modules.
"""

from typing import Any, Dict, Optional
from fastapi import HTTPException, status, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.logging import logger


class AppException(HTTPException):
    """Base class for all custom application exceptions."""

    def __init__(
        self,
        status_code: int,
        message: str,
        code: str = "INTERNAL_SERVER_ERROR",
        details: Optional[Any] = None
    ):
        super().__init__(status_code=status_code, detail=message)
        self.message = message
        self.code = code
        self.details = details


class ResourceNotFoundException(AppException):
    """Raised when requested entity is not found in database."""

    def __init__(self, resource_name: str, identifier: Any):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            message=f"{resource_name} with identifier '{identifier}' was not found.",
            code="RESOURCE_NOT_FOUND"
        )


class UnauthorizedException(AppException):
    """Raised when authentication fails or token is missing/invalid."""

    def __init__(self, message: str = "Invalid or expired authentication credentials."):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message=message,
            code="UNAUTHORIZED"
        )


class ForbiddenException(AppException):
    """Raised when user lacks required RBAC permissions."""

    def __init__(self, message: str = "You do not have permission to access this resource."):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            message=message,
            code="FORBIDDEN"
        )


class BadRequestException(AppException):
    """Raised when input parameters fail domain validation rules."""

    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            message=message,
            code="BAD_REQUEST",
            details=details
        )


class ConflictException(AppException):
    """Raised when duplicate resource creation violates unique constraint."""

    def __init__(self, message: str):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            message=message,
            code="RESOURCE_CONFLICT"
        )


async def custom_app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """FastAPI Exception Handler for custom AppException instances."""
    logger.warning(f"AppException [{exc.code}] on {request.method} {request.url.path}: {exc.message}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details
            }
        }
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """FastAPI Exception Handler for Pydantic input validation errors."""
    errors = []
    for err in exc.errors():
        field = " -> ".join([str(loc) for loc in err.get("loc", []) if loc != "body"])
        errors.append({
            "field": field,
            "message": err.get("msg"),
            "type": err.get("type")
        })

    logger.warning(f"Validation failure on {request.method} {request.url.path}: {errors}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Input validation failed. Please check payload details.",
                "details": errors
            }
        }
    )


async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all Global Exception Handler for unexpected server errors (HTTP 500)."""
    logger.error(f"Unhandled Internal Server Error on {request.method} {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred on the server. Please try again later.",
                "details": str(exc) if settings.DEBUG else None
            }
        }
    )
