"""
Leave Management Router Endpoints.
Provides REST API endpoints for applying for leave, approving/rejecting leave applications.
"""

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.schemas.leave_schema import LeaveCreate, LeaveStatusUpdate, LeaveResponse
from app.services.leave_service import LeaveService
from app.services.log_service import LogService
from app.middleware.auth_middleware import get_current_active_user, require_roles

router = APIRouter(prefix="/leaves", tags=["Leaves"])


@router.get("", response_model=List[LeaveResponse])
async def list_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lists all employee leave applications."""
    return LeaveService.get_all_leaves(db)


@router.post("", response_model=LeaveResponse, status_code=status.HTTP_201_CREATED)
async def apply_leave(
    leave_in: LeaveCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Submits a new leave request."""
    leave = LeaveService.apply_leave(db, leave_in)
    await LogService.create_notification(
        recipient_email=current_user.email,
        title="Leave Application Submitted",
        message=f"Your leave request for {leave.total_days} day(s) has been submitted for approval.",
        type="info"
    )
    return leave


@router.put("/{leave_id}/status", response_model=LeaveResponse)
async def update_leave_status(
    leave_id: int,
    status_in: LeaveStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Approves or rejects a leave request (Admin / HR only)."""
    approver = f"{current_user.first_name} {current_user.last_name}"
    updated_leave = LeaveService.update_leave_status(db, leave_id, status_in, approver)
    return updated_leave
