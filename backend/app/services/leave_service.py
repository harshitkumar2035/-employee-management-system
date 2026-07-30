"""
Leave Management Business Logic Service.
Handles leave applications, date validations, total day calculations, and approval flows.
"""

from typing import List
from sqlalchemy.orm import Session
from app.models.leave import Leave, LeaveStatus
from app.models.employee import Employee
from app.schemas.leave_schema import LeaveCreate, LeaveStatusUpdate, LeaveResponse
from app.core.exceptions import ResourceNotFoundException, BadRequestException


class LeaveService:
    @staticmethod
    def apply_leave(db: Session, leave_in: LeaveCreate) -> LeaveResponse:
        """Submits a leave application with validated start and end dates."""
        emp = db.query(Employee).filter(Employee.id == leave_in.employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", leave_in.employee_id)

        if leave_in.end_date < leave_in.start_date:
            raise BadRequestException("Leave end date cannot precede start date.")

        delta = (leave_in.end_date - leave_in.start_date).days + 1
        new_leave = Leave(
            employee_id=leave_in.employee_id,
            leave_type=leave_in.leave_type,
            start_date=leave_in.start_date,
            end_date=leave_in.end_date,
            total_days=float(delta),
            reason=leave_in.reason,
            status=LeaveStatus.PENDING
        )

        db.add(new_leave)
        db.commit()
        db.refresh(new_leave)

        resp = LeaveResponse.model_validate(new_leave)
        resp.employee_name = emp.full_name
        return resp

    @staticmethod
    def update_leave_status(db: Session, leave_id: int, status_in: LeaveStatusUpdate, approver_name: str) -> LeaveResponse:
        """Approves or rejects a pending leave application."""
        leave = db.query(Leave).filter(Leave.id == leave_id).first()
        if not leave:
            raise ResourceNotFoundException("Leave application", leave_id)

        leave.status = status_in.status
        leave.approved_by = approver_name
        if status_in.status == LeaveStatus.REJECTED:
            leave.rejection_reason = status_in.rejection_reason

        db.commit()
        db.refresh(leave)

        resp = LeaveResponse.model_validate(leave)
        if leave.employee:
            resp.employee_name = leave.employee.full_name
        return resp

    @staticmethod
    def get_all_leaves(db: Session) -> List[LeaveResponse]:
        """Lists all leave requests across the company."""
        leaves = db.query(Leave).order_by(Leave.created_at.desc()).all()
        result = []
        for l in leaves:
            resp = LeaveResponse.model_validate(l)
            if l.employee:
                resp.employee_name = l.employee.full_name
            result.append(resp)
        return result
