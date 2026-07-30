"""
Salary Pydantic Schemas.
Handles monthly payroll generation, allowances, deductions, and payment tracking.
"""

from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel, Field
from app.models.salary import PaymentStatus


class SalaryBase(BaseModel):
    employee_id: int
    month: str = Field(..., description="e.g. 'July 2026'")
    base_salary: float = Field(..., ge=0)
    allowances: float = Field(default=0.0, ge=0)
    deductions: float = Field(default=0.0, ge=0)


class SalaryCreate(SalaryBase):
    pass


class SalaryStatusUpdate(BaseModel):
    payment_status: PaymentStatus
    payment_date: Optional[date] = None


class SalaryResponse(SalaryBase):
    id: int
    net_salary: float
    payment_status: PaymentStatus
    payment_date: Optional[date] = None
    employee_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
