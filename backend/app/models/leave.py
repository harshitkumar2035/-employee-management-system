"""
Leave ORM Model.
Manages employee leave applications, date ranges, types, and approval status.
"""

import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Date, Float, DateTime, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.mysql import Base


class LeaveType(str, enum.Enum):
    ANNUAL = "Annual"
    SICK = "Sick"
    CASUAL = "Casual"
    MATERNITY = "Maternity"
    PATERNITY = "Paternity"
    UNPAID = "Unpaid"


class LeaveStatus(str, enum.Enum):
    PENDING = "Pending"
    APPROVED = "Approved"
    REJECTED = "Rejected"


class Leave(Base):
    __tablename__ = "leaves"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    employee_id = Column(Integer, ForeignKey("employees.id", ondelete="CASCADE"), nullable=False, index=True)
    leave_type = Column(Enum(LeaveType), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    total_days = Column(Float, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(Enum(LeaveStatus), default=LeaveStatus.PENDING, nullable=False, index=True)
    approved_by = Column(String(150), nullable=True)
    rejection_reason = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    employee = relationship("Employee", back_populates="leaves")

    def __repr__(self):
        return f"<Leave id={self.id} emp_id={self.employee_id} type='{self.leave_type}' status='{self.status}'>"
