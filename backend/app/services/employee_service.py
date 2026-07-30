"""
Employee Management Business Logic Service.
Handles CRUD operations, multi-column search, pagination, sorting, status toggles, and bulk actions.
"""

import math
import uuid
from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc

from app.models.employee import Employee, EmployeeStatus
from app.models.department import Department
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeePaginatedResponse, EmployeeResponse
from app.core.exceptions import ResourceNotFoundException, ConflictException, BadRequestException


class EmployeeService:
    @staticmethod
    def get_employees(
        db: Session,
        page: int = 1,
        limit: int = 10,
        search: Optional[str] = None,
        department_id: Optional[int] = None,
        status: Optional[EmployeeStatus] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc"
    ) -> Tuple[List[EmployeeResponse], int, int]:
        """
        Retrieves paginated employee records with optional global search, filtering, and dynamic sorting.
        """
        query = db.query(Employee)

        # Global Search across multiple fields
        if search:
            search_fmt = f"%{search}%"
            query = query.filter(
                or_(
                    Employee.first_name.ilike(search_fmt),
                    Employee.last_name.ilike(search_fmt),
                    Employee.email.ilike(search_fmt),
                    Employee.employee_code.ilike(search_fmt),
                    Employee.designation.ilike(search_fmt),
                    Employee.phone.ilike(search_fmt)
                )
            )

        # Department & Status Filters
        if department_id:
            query = query.filter(Employee.department_id == department_id)
        if status:
            query = query.filter(Employee.status == status)

        # Dynamic Sorting
        sort_attr = getattr(Employee, sort_by, Employee.created_at)
        if sort_order.lower() == "asc":
            query = query.order_by(asc(sort_attr))
        else:
            query = query.order_by(desc(sort_attr))

        total = query.count()
        offset = (page - 1) * limit
        employees = query.offset(offset).limit(limit).all()

        # Map to Response Objects with Department Names
        result = []
        for emp in employees:
            resp = EmployeeResponse.model_validate(emp)
            if emp.department:
                resp.department_name = emp.department.name
            result.append(resp)

        total_pages = math.ceil(total / limit) if total > 0 else 1
        return result, total, total_pages

    @staticmethod
    def create_employee(db: Session, emp_in: EmployeeCreate) -> EmployeeResponse:
        """Creates a new employee record and generates unique employee code if absent."""
        # Check email uniqueness
        existing_email = db.query(Employee).filter(Employee.email == emp_in.email).first()
        if existing_email:
            raise ConflictException(f"Employee with email '{emp_in.email}' already exists.")

        # Verify department exists
        dept = db.query(Department).filter(Department.id == emp_in.department_id).first()
        if not dept:
            raise ResourceNotFoundException("Department", emp_in.department_id)

        # Auto-generate Employee Code if not supplied
        code = emp_in.employee_code
        if not code:
            code = f"EMP-{uuid.uuid4().hex[:6].upper()}"

        new_emp = Employee(
            employee_code=code,
            first_name=emp_in.first_name,
            last_name=emp_in.last_name,
            email=emp_in.email,
            phone=emp_in.phone,
            designation=emp_in.designation,
            joining_date=emp_in.joining_date,
            salary=emp_in.salary,
            department_id=emp_in.department_id,
            status=emp_in.status,
            address=emp_in.address,
            emergency_contact=emp_in.emergency_contact
        )

        db.add(new_emp)
        db.commit()
        db.refresh(new_emp)

        resp = EmployeeResponse.model_validate(new_emp)
        resp.department_name = dept.name
        return resp

    @staticmethod
    def get_employee_by_id(db: Session, employee_id: int) -> EmployeeResponse:
        """Retrieves a single employee by primary key ID."""
        emp = db.query(Employee).filter(Employee.id == employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", employee_id)
        resp = EmployeeResponse.model_validate(emp)
        if emp.department:
            resp.department_name = emp.department.name
        return resp

    @staticmethod
    def update_employee(db: Session, employee_id: int, emp_in: EmployeeUpdate) -> EmployeeResponse:
        """Updates an existing employee record."""
        emp = db.query(Employee).filter(Employee.id == employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", employee_id)

        update_data = emp_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(emp, field, value)

        db.commit()
        db.refresh(emp)

        resp = EmployeeResponse.model_validate(emp)
        if emp.department:
            resp.department_name = emp.department.name
        return resp

    @staticmethod
    def delete_employee(db: Session, employee_id: int):
        """Deletes an employee record from the system."""
        emp = db.query(Employee).filter(Employee.id == employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", employee_id)

        db.delete(emp)
        db.commit()

    @staticmethod
    def bulk_delete_employees(db: Session, employee_ids: List[int]) -> int:
        """Deletes multiple employee records in a single transaction batch."""
        deleted_count = db.query(Employee).filter(Employee.id.in_(employee_ids)).delete(synchronize_session=False)
        db.commit()
        return deleted_count