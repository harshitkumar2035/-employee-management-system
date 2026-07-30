"""
Department Pydantic Schemas.
Handles validation for department creation, update, and response with employee count metrics.
"""

from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field


class DepartmentBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=20)
    description: Optional[str] = None
    manager_name: Optional[str] = None


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    code: Optional[str] = Field(None, min_length=2, max_length=20)
    description: Optional[str] = None
    manager_name: Optional[str] = None


class DepartmentResponse(DepartmentBase):
    id: int
    employee_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
