"""
MongoDB Audit Log & Notification Router Endpoints.
Allows administrators to browse security audit events and users to fetch notifications.
"""

from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from app.models.user import User, UserRole
from app.services.log_service import LogService
from app.middleware.auth_middleware import get_current_active_user, require_roles

router = APIRouter(prefix="/logs", tags=["Audit & Activity Logs"])


@router.get("/audit", response_model=List[Dict[str, Any]])
async def get_audit_logs(
    limit: int = 50,
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Fetches recent security audit logs from MongoDB (Admin / HR only)."""
    return await LogService.get_recent_audit_logs(limit=limit)


@router.get("/notifications", response_model=List[Dict[str, Any]])
async def get_notifications(
    current_user: User = Depends(get_current_active_user)
):
    """Fetches user notifications from MongoDB."""
    return await LogService.get_user_notifications(recipient_email=current_user.email)
