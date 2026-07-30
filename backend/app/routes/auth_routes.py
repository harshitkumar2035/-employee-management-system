"""
Authentication Router Endpoints.
Provides user registration, login, token refresh, and user profile endpoints.
"""

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.schemas.user_schema import UserCreate, UserLogin, TokenResponse, UserResponse
from app.services.auth_service import AuthService
from app.services.log_service import LogService
from app.middleware.auth_middleware import get_current_active_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, request: Request, db: Session = Depends(get_db)):
    """Registers a new user account."""
    user = AuthService.register_user(db, user_in)
    await LogService.create_audit_log(
        user_email=user.email,
        action="USER_REGISTER",
        resource="Users",
        user_id=user.id,
        ip_address=request.client.host if request.client else "127.0.0.1"
    )
    return user


@router.post("/login", response_model=TokenResponse)
async def login(login_data: UserLogin, request: Request, db: Session = Depends(get_db)):
    """Authenticates user and issues access/refresh tokens."""
    ip = request.client.host if request.client else "127.0.0.1"
    agent = request.headers.get("user-agent", "Unknown")
    try:
        tokens = AuthService.authenticate_user(db, login_data)
        await LogService.create_login_log(user_email=login_data.email, status="SUCCESS", ip_address=ip, user_agent=agent)
        await LogService.create_audit_log(user_email=login_data.email, action="USER_LOGIN", resource="Auth", ip_address=ip)
        return tokens
    except Exception as e:
        await LogService.create_login_log(user_email=login_data.email, status="FAILED", ip_address=ip, user_agent=agent)
        raise e


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_active_user)):
    """Gets authenticated user profile."""
    return current_user
