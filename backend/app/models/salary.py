"""
Salary / Payroll ORM Model.
Stores monthly payroll records, allowances, deductions, and payment status per employee.
"""

import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database.mysql import Base


class PaymentStatus(str, enum.Enum):
    PAID = "Paid"
    PENDING = "Pending"
    PROCESSING = "Processing"


class Salary(Base):
    __tablename__ = "salaries"
    __table_args__ = (
        UniqueConstraint("employee_id", "month", name="uix_employee_monthly_salary"),
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    employee_id = Column(Integer, ForeignKey("employees.id", ondelete="CASCADE"), nullable=False, index=True)
    month = Column(String(20), nullable=False, index=True)  # e.g., "July 2026"
    base_salary = Column(Float, nullable=False)
    allowances = Column(Float, default=0.0, nullable=False)
    deductions = Column(Float, default=0.0, nullable=False)
    net_salary = Column(Float, nullable=False)
    payment_status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING, nullable=False, index=True)
    payment_date = Column(Date, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    employee = relationship("Employee", back_populates="salaries")

    def __repr__(self):
        return f"<Salary id={self.id} emp_id={self.employee_id} month='{self.month}' net={self.net_salary}>"
