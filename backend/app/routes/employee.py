from fastapi import APIRouter
from fastapi import Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from backend.app.routes.employee import EmployeeCreate
from backend.app.routes.employee import EmployeeResponse
from app.services.employee_service import create_employee

router = APIRouter(
    prefix="/employees",
    tags=["Employees"]
)
@router.post(
    "/",
    response_model=EmployeeResponse
)
def add_employee(
    employee: EmployeeCreate,
    db: Session = Depends(get_db)
):
    return create_employee(db, employee)