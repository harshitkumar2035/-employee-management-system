"""
Salary / Payroll Router Endpoints.
Provides REST API endpoints for generating payslips and processing salary disbursements.
"""

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.schemas.salary_schema import SalaryCreate, SalaryStatusUpdate, SalaryResponse
from app.services.salary_service import SalaryService
from app.middleware.auth_middleware import get_current_active_user, require_roles

router = APIRouter(prefix="/salaries", tags=["Salaries"])


@router.get("", response_model=List[SalaryResponse])
async def list_salaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lists all generated payroll records."""
    return SalaryService.get_all_salaries(db)


@router.post("", response_model=SalaryResponse, status_code=status.HTTP_201_CREATED)
async def generate_salary(
    sal_in: SalaryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Generates monthly payslip for an employee (Admin / HR only)."""
    return SalaryService.generate_salary_slip(db, sal_in)


@router.put("/{salary_id}/status", response_model=SalaryResponse)
async def update_salary_status(
    salary_id: int,
    status_in: SalaryStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Updates payment disbursement status (Admin / HR only)."""
    return SalaryService.update_payment_status(db, salary_id, status_in)
