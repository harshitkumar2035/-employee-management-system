from pydantic import BaseModel, EmailStr
class EmployeeCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str
    department: str
    designation: str
    salary: int

class EmployeeResponse(EmployeeCreate):
    id: int
    model_config = {
        "from_attributes": True
    }