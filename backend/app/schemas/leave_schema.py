"""
Leave Pydantic Schemas.
Handles leave applications, approvals, rejections, and response objects.
"""

from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel, Field
from app.models.leave import LeaveType, LeaveStatus


class LeaveBase(BaseModel):
    employee_id: int
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: str = Field(..., min_length=5)


class LeaveCreate(LeaveBase):
    pass


class LeaveStatusUpdate(BaseModel):
    status: LeaveStatus
    rejection_reason: Optional[str] = None


class LeaveResponse(LeaveBase):
    id: int
    total_days: float
    status: LeaveStatus
    employee_name: Optional[str] = None
    approved_by: Optional[str] = None
    rejection_reason: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
