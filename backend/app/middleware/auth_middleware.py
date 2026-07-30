"""
Authentication & Role-Based Access Control (RBAC) Middleware & Dependencies.
Provides token extraction, database user verification, and permission enforcement.
"""

from typing import List, Callable
from fastapi import Depends, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.core.security import decode_token
from app.core.exceptions import UnauthorizedException, ForbiddenException

# OAuth2 Scheme specifying Token URL
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """
    Extracts JWT Bearer token, validates claims, and retrieves user from database.
    """
    payload = decode_token(token)
    token_type = payload.get("type")
    if token_type != "access":
        raise UnauthorizedException("Invalid token type. Access token required.")
    
    email: str = payload.get("sub")
    if not email:
        raise UnauthorizedException("Invalid authentication token payload.")
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise UnauthorizedException("User account associated with this token no longer exists.")
    
    return user


def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Ensures current authenticated user account is active.
    """
    if not current_user.is_active:
        raise ForbiddenException("User account is inactive or deactivated.")
    return current_user


def require_roles(allowed_roles: List[UserRole]) -> Callable:
    """
    Factory function for RBAC permission dependency.
    Validates if current user's role is included in allowed_roles list.
    """
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role not in allowed_roles:
            raise ForbiddenException(
                f"Action restricted. Required roles: {[r.value for r in allowed_roles]}, "
                f"your role: {current_user.role.value}"
            )
        return current_user
    
    return role_checker
