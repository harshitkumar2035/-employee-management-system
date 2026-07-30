"""
Attendance Pydantic Schemas.
Handles validation for daily employee check-in/out and attendance logging.
"""

from typing import Optional, List
from datetime import date, time, datetime
from pydantic import BaseModel
from app.models.attendance import AttendanceStatus


class AttendanceBase(BaseModel):
    employee_id: int
    date: date
    check_in: Optional[time] = None
    check_out: Optional[time] = None
    status: AttendanceStatus = AttendanceStatus.PRESENT
    notes: Optional[str] = None


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceUpdate(BaseModel):
    check_in: Optional[time] = None
    check_out: Optional[time] = None
    status: Optional[AttendanceStatus] = None
    notes: Optional[str] = None


class AttendanceResponse(AttendanceBase):
    id: int
    employee_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class BulkAttendanceCreate(BaseModel):
    date: date
    records: List[AttendanceCreate]
