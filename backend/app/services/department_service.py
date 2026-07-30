"""
Department Business Logic Service.
Handles department management and employee count metric calculation.
"""

from typing import List
from sqlalchemy.orm import Session
from app.models.department import Department
from app.models.employee import Employee
from app.schemas.department_schema import DepartmentCreate, DepartmentUpdate, DepartmentResponse
from app.core.exceptions import ResourceNotFoundException, ConflictException


class DepartmentService:
    @staticmethod
    def get_all_departments(db: Session) -> List[DepartmentResponse]:
        """Fetches all departments with current employee counts."""
        departments = db.query(Department).all()
        result = []
        for dept in departments:
            count = db.query(Employee).filter(Employee.department_id == dept.id).count()
            resp = DepartmentResponse.model_validate(dept)
            resp.employee_count = count
            result.append(resp)
        return result

    @staticmethod
    def create_department(db: Session, dept_in: DepartmentCreate) -> DepartmentResponse:
        """Creates a new department with unique code and name validation."""
        existing = db.query(Department).filter(
            (Department.code == dept_in.code) | (Department.name == dept_in.name)
        ).first()
        if existing:
            raise ConflictException(f"Department with code '{dept_in.code}' or name '{dept_in.name}' already exists.")

        new_dept = Department(
            name=dept_in.name,
            code=dept_in.code.upper(),
            description=dept_in.description,
            manager_name=dept_in.manager_name
        )
        db.add(new_dept)
        db.commit()
        db.refresh(new_dept)

        resp = DepartmentResponse.model_validate(new_dept)
        resp.employee_count = 0
        return resp

    @staticmethod
    def update_department(db: Session, dept_id: int, dept_in: DepartmentUpdate) -> DepartmentResponse:
        """Updates an existing department."""
        dept = db.query(Department).filter(Department.id == dept_id).first()
        if not dept:
            raise ResourceNotFoundException("Department", dept_id)

        update_data = dept_in.model_dump(exclude_unset=True)
        for field, val in update_data.items():
            if field == "code" and val:
                val = val.upper()
            setattr(dept, field, val)

        db.commit()
        db.refresh(dept)

        count = db.query(Employee).filter(Employee.department_id == dept.id).count()
        resp = DepartmentResponse.model_validate(dept)
        resp.employee_count = count
        return resp

    @staticmethod
    def delete_department(db: Session, dept_id: int):
        """Deletes department if no active employees are assigned."""
        dept = db.query(Department).filter(Department.id == dept_id).first()
        if not dept:
            raise ResourceNotFoundException("Department", dept_id)

        count = db.query(Employee).filter(Employee.department_id == dept.id).count()
        if count > 0:
            raise ConflictException(f"Cannot delete department '{dept.name}' because it contains {count} employees.")

        db.delete(dept)
        db.commit()
