from sqlalchemy.orm import Session
from app.models.employee import Employee
def create_employee(db: Session, employee):
    new_employee = Employee(**employee.model_dump())
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    return new_employee