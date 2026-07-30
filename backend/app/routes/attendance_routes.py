"""
Attendance Router Endpoints.
Provides REST API endpoints for recording daily attendance and querying records.
"""

from typing import List
from datetime import date
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.schemas.attendance_schema import AttendanceCreate, AttendanceResponse
from app.services.attendance_service import AttendanceService
from app.middleware.auth_middleware import get_current_active_user, require_roles

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
async def mark_attendance(
    att_in: AttendanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Marks daily attendance for an employee (Admin / HR only)."""
    return AttendanceService.mark_attendance(db, att_in)


@router.get("", response_model=List[AttendanceResponse])
async def get_attendance_by_date(
    target_date: date = Query(default_factory=date.today),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Gets attendance logs for a specific target date."""
    return AttendanceService.get_attendance_by_date(db, target_date)
