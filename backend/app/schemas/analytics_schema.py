"""
Analytics & Dashboard Pydantic Schemas.
Wraps aggregate stats, department breakdown, charts data, and activity feeds.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.schemas.employee import EmployeeResponse


class DepartmentDistribution(BaseModel):
    name: str
    count: int


class MonthlySalaryTrend(BaseModel):
    month: str
    amount: float


class AttendanceBreakdown(BaseModel):
    status: str
    count: int


class DashboardStatsResponse(BaseModel):
    employee_count: int
    department_count: int
    today_attendance_count: int
    absent_count: int
    total_salary_expense: float
    attendance_rate_percentage: float
    latest_employees: List[EmployeeResponse]
    recent_activities: List[Dict[str, Any]]
    department_distribution: List[DepartmentDistribution]
    monthly_salary_trend: List[MonthlySalaryTrend]
    attendance_breakdown: List[AttendanceBreakdown]
