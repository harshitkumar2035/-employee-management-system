"""
Employee Pydantic Schemas.
Handles validation for employee creation, modification, search filtering, and paginated outputs.
"""

from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, EmailStr, Field
from app.models.employee import EmployeeStatus


class EmployeeBase(BaseModel):
    first_name: str = Field(..., min_length=2, max_length=100)
    last_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30)
    designation: str = Field(..., min_length=2, max_length=100)
    joining_date: date
    salary: float = Field(..., ge=0)
    department_id: int
    status: EmployeeStatus = EmployeeStatus.ACTIVE
    address: Optional[str] = None
    emergency_contact: Optional[str] = None


class EmployeeCreate(EmployeeBase):
    employee_code: Optional[str] = None


class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=2, max_length=100)
    last_name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, min_length=7, max_length=30)
    designation: Optional[str] = Field(None, min_length=2, max_length=100)
    joining_date: Optional[date] = None
    salary: Optional[float] = Field(None, ge=0)
    department_id: Optional[int] = None
    status: Optional[EmployeeStatus] = None
    avatar_url: Optional[str] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None


class EmployeeResponse(EmployeeBase):
    id: int
    employee_code: str
    full_name: str
    department_name: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class EmployeePaginatedResponse(BaseModel):
    items: List[EmployeeResponse]
    total: int
    page: int
    limit: int
    total_pages: int


class BulkDeleteRequest(BaseModel):
    employee_ids: List[int] = Field(..., min_items=1)
