"""
SQLAlchemy Models Package Initialization.
Imports all models to register them with Base metadata.
"""

from app.database.mysql import Base
from app.models.user import User, UserRole
from app.models.department import Department
from app.models.employee import Employee, EmployeeStatus
from app.models.attendance import Attendance, AttendanceStatus
from app.models.leave import Leave, LeaveType, LeaveStatus
from app.models.salary import Salary, PaymentStatus

__all__ = [
    "Base",
    "User",
    "UserRole",
    "Department",
    "Employee",
    "EmployeeStatus",
    "Attendance",
    "AttendanceStatus",
    "Leave",
    "LeaveType",
    "LeaveStatus",
    "Salary",
    "PaymentStatus",
]
