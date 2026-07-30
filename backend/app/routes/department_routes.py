"""
Department Router Endpoints.
Provides REST API endpoints for department listing, creation, modification, and deletion.
"""

from typing import List
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.schemas.department_schema import DepartmentCreate, DepartmentUpdate, DepartmentResponse
from app.services.department_service import DepartmentService
from app.services.log_service import LogService
from app.middleware.auth_middleware import get_current_active_user, require_roles

router = APIRouter(prefix="/departments", tags=["Departments"])


@router.get("", response_model=List[DepartmentResponse])
async def list_departments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lists all active departments with employee metrics."""
    return DepartmentService.get_all_departments(db)


@router.post("", response_model=DepartmentResponse, status_code=status.HTTP_201_CREATED)
async def create_department(
    dept_in: DepartmentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Creates a new department (Admin / HR only)."""
    dept = DepartmentService.create_department(db, dept_in)
    await LogService.create_audit_log(
        user_email=current_user.email,
        action="CREATE_DEPARTMENT",
        resource=f"Department:{dept.id}",
        user_id=current_user.id
    )
    return dept


@router.put("/{department_id}", response_model=DepartmentResponse)
async def update_department(
    department_id: int,
    dept_in: DepartmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Updates department metadata (Admin / HR only)."""
    return DepartmentService.update_department(db, department_id, dept_in)


@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN]))
):
    """Deletes a department if no employees are assigned (Admin only)."""
    DepartmentService.delete_department(db, department_id)
