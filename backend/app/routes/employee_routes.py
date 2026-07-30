"""
Employee Management Router Endpoints.
Provides REST API endpoints for Employee CRUD, search, pagination, image upload, CSV export, and bulk deletion.
"""

import os
import csv
import io
import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, UploadFile, File, Request, status
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy.orm import Session

from app.database.mysql import get_db
from app.models.user import User, UserRole
from app.models.employee import EmployeeStatus
from app.schemas.employee import (
    EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeePaginatedResponse, BulkDeleteRequest
)
from app.services.employee_service import EmployeeService
from app.services.log_service import LogService
from app.middleware.auth_middleware import get_current_active_user, require_roles
from app.core.config import settings
from app.core.exceptions import BadRequestException

router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("", response_model=EmployeePaginatedResponse)
async def list_employees(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    department_id: Optional[int] = None,
    status: Optional[EmployeeStatus] = None,
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lists employee records with pagination, global search, filtering, and sorting."""
    items, total, total_pages = EmployeeService.get_employees(
        db, page=page, limit=limit, search=search, department_id=department_id,
        status=status, sort_by=sort_by, sort_order=sort_order
    )
    return EmployeePaginatedResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages
    )


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def create_employee(
    emp_in: EmployeeCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Creates a new employee record (Admin / HR only)."""
    emp = EmployeeService.create_employee(db, emp_in)
    await LogService.create_audit_log(
        user_email=current_user.email,
        action="CREATE_EMPLOYEE",
        resource=f"Employee:{emp.id}",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1"
    )
    return emp


@router.get("/export/csv")
async def export_employees_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Exports all employee records as a downloadable CSV file."""
    employees, _, _ = EmployeeService.get_employees(db, page=1, limit=10000)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Employee Code", "Full Name", "Email", "Phone", "Designation",
        "Department", "Salary", "Status", "Joining Date"
    ])
    for emp in employees:
        writer.writerow([
            emp.employee_code, emp.full_name, emp.email, emp.phone,
            emp.designation, emp.department_name or "N/A", emp.salary, emp.status, emp.joining_date
        ])
    
    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=employees_export.csv"}
    )


@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Gets details of a single employee by ID."""
    return EmployeeService.get_employee_by_id(db, employee_id)


@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(
    employee_id: int,
    emp_in: EmployeeUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN, UserRole.HR]))
):
    """Updates an existing employee record (Admin / HR only)."""
    emp = EmployeeService.update_employee(db, employee_id, emp_in)
    await LogService.create_audit_log(
        user_email=current_user.email,
        action="UPDATE_EMPLOYEE",
        resource=f"Employee:{employee_id}",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1"
    )
    return emp


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employee(
    employee_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN]))
):
    """Deletes an employee record (Admin only)."""
    EmployeeService.delete_employee(db, employee_id)
    await LogService.create_audit_log(
        user_email=current_user.email,
        action="DELETE_EMPLOYEE",
        resource=f"Employee:{employee_id}",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1"
    )


@router.post("/bulk-delete")
async def bulk_delete_employees(
    payload: BulkDeleteRequest,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.ADMIN]))
):
    """Bulk deletes multiple employee records (Admin only)."""
    count = EmployeeService.bulk_delete_employees(db, payload.employee_ids)
    await LogService.create_audit_log(
        user_email=current_user.email,
        action="BULK_DELETE_EMPLOYEES",
        resource=f"Count:{count}",
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1"
    )
    return {"success": True, "message": f"Successfully deleted {count} employees.", "count": count}


@router.post("/{employee_id}/upload-avatar")
async def upload_employee_avatar(
    employee_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Uploads an avatar image for an employee."""
    if not file.content_type.startswith("image/"):
        raise BadRequestException("Uploaded file must be a valid image (JPEG/PNG/WEBP).")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    ext = file.filename.split(".")[-1] if "." in file.filename else "png"
    filename = f"avatar_emp_{employee_id}_{uuid.uuid4().hex[:8]}.{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)

    contents = await file.read()
    with open(file_path, "wb") as f:
        f.write(contents)

    avatar_url = f"/static/uploads/{filename}"
    emp_update = EmployeeUpdate(avatar_url=avatar_url)
    updated_emp = EmployeeService.update_employee(db, employee_id, emp_update)
    return {"success": True, "avatar_url": avatar_url, "employee": updated_emp}
