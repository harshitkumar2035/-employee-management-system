"""
Attendance Business Logic Service.
Handles marking daily attendance, employee attendance retrieval, and bulk records.
"""

from typing import List, Optional
from datetime import date
from sqlalchemy.orm import Session

from app.models.attendance import Attendance, AttendanceStatus
from app.models.employee import Employee
from app.schemas.attendance_schema import AttendanceCreate, AttendanceResponse, BulkAttendanceCreate
from app.core.exceptions import ResourceNotFoundException, ConflictException


class AttendanceService:
    @staticmethod
    def mark_attendance(db: Session, att_in: AttendanceCreate) -> AttendanceResponse:
        """Marks or updates daily attendance for an employee."""
        emp = db.query(Employee).filter(Employee.id == att_in.employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", att_in.employee_id)

        # Check existing entry for date
        existing = db.query(Attendance).filter(
            Attendance.employee_id == att_in.employee_id,
            Attendance.date == att_in.date
        ).first()

        if existing:
            existing.check_in = att_in.check_in or existing.check_in
            existing.check_out = att_in.check_out or existing.check_out
            existing.status = att_in.status
            existing.notes = att_in.notes or existing.notes
            att_obj = existing
        else:
            att_obj = Attendance(
                employee_id=att_in.employee_id,
                date=att_in.date,
                check_in=att_in.check_in,
                check_out=att_in.check_out,
                status=att_in.status,
                notes=att_in.notes
            )
            db.add(att_obj)

        db.commit()
        db.refresh(att_obj)

        resp = AttendanceResponse.model_validate(att_obj)
        resp.employee_name = emp.full_name
        return resp

    @staticmethod
    def get_attendance_by_date(db: Session, target_date: date) -> List[AttendanceResponse]:
        """Fetches all employee attendance records for a specific date."""
        records = db.query(Attendance).filter(Attendance.date == target_date).all()
        result = []
        for rec in records:
            resp = AttendanceResponse.model_validate(rec)
            if rec.employee:
                resp.employee_name = rec.employee.full_name
            result.append(resp)
        return result
