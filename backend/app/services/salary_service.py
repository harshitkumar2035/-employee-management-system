"""
Salary & Payroll Business Logic Service.
Calculates net pay, processes monthly salary disbursements, and updates payment statuses.
"""

from typing import List
from sqlalchemy.orm import Session

from app.models.salary import Salary, PaymentStatus
from app.models.employee import Employee
from app.schemas.salary_schema import SalaryCreate, SalaryStatusUpdate, SalaryResponse
from app.core.exceptions import ResourceNotFoundException, ConflictException


class SalaryService:
    @staticmethod
    def generate_salary_slip(db: Session, sal_in: SalaryCreate) -> SalaryResponse:
        """Generates a monthly payslip record with net salary computation."""
        emp = db.query(Employee).filter(Employee.id == sal_in.employee_id).first()
        if not emp:
            raise ResourceNotFoundException("Employee", sal_in.employee_id)

        # Check unique monthly payslip constraint
        existing = db.query(Salary).filter(
            Salary.employee_id == sal_in.employee_id,
            Salary.month == sal_in.month
        ).first()
        if existing:
            raise ConflictException(f"Salary slip for employee '{emp.full_name}' for month '{sal_in.month}' already exists.")

        net = sal_in.base_salary + sal_in.allowances - sal_in.deductions
        new_salary = Salary(
            employee_id=sal_in.employee_id,
            month=sal_in.month,
            base_salary=sal_in.base_salary,
            allowances=sal_in.allowances,
            deductions=sal_in.deductions,
            net_salary=net,
            payment_status=PaymentStatus.PENDING
        )

        db.add(new_salary)
        db.commit()
        db.refresh(new_salary)

        resp = SalaryResponse.model_validate(new_salary)
        resp.employee_name = emp.full_name
        return resp

    @staticmethod
    def update_payment_status(db: Session, salary_id: int, status_in: SalaryStatusUpdate) -> SalaryResponse:
        """Updates payment status (e.g. Paid, Pending) for a payslip."""
        sal = db.query(Salary).filter(Salary.id == salary_id).first()
        if not sal:
            raise ResourceNotFoundException("Salary record", salary_id)

        sal.payment_status = status_in.payment_status
        if status_in.payment_date:
            sal.payment_date = status_in.payment_date

        db.commit()
        db.refresh(sal)

        resp = SalaryResponse.model_validate(sal)
        if sal.employee:
            resp.employee_name = sal.employee.full_name
        return resp

    @staticmethod
    def get_all_salaries(db: Session) -> List[SalaryResponse]:
        """Fetches all generated salary records."""
        salaries = db.query(Salary).order_by(Salary.created_at.desc()).all()
        result = []
        for s in salaries:
            resp = SalaryResponse.model_validate(s)
            if s.employee:
                resp.employee_name = s.employee.full_name
            result.append(resp)
        return result
