/**
 * Global TypeScript Interfaces and Data Types.
 * Strictly typed entities for Employee Management System.
 */

// User Role Enum
export type UserRole = 'ADMIN' | 'HR' | 'EMPLOYEE';

// Employee Status Enum
export type EmployeeStatus = 'Active' | 'Inactive';

// Attendance Status Enum
export type AttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'On Leave' | 'Late';

// Leave Type Enum
export type LeaveType = 'Annual' | 'Sick' | 'Casual' | 'Maternity' | 'Paternity' | 'Unpaid';

// Leave Status Enum
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

// Authenticated User Interface
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

// Department Interface
export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  manager_name?: string;
  employee_count: number;
  created_at: string;
  updated_at?: string;
}

// Employee Interface
export interface Employee {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  department_id: number;
  department_name?: string;
  designation: string;
  joining_date: string;
  salary: number;
  status: EmployeeStatus;
  avatar_url?: string;
  address?: string;
  emergency_contact?: string;
  user_id?: number;
  created_at: string;
  updated_at?: string;
}

// Attendance Record Interface
export interface Attendance {
  id: number;
  employee_id: number;
  employee_name: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: AttendanceStatus;
  notes?: string;
  created_at: string;
}

// Leave Request Interface
export interface Leave {
  id: number;
  employee_id: number;
  employee_name: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: LeaveStatus;
  approved_by?: string;
  rejection_reason?: string;
  created_at: string;
}

// Salary / Payroll Record Interface
export interface Salary {
  id: number;
  employee_id: number;
  employee_name: string;
  month: string; // e.g. "July 2026"
  base_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  payment_status: 'Paid' | 'Pending' | 'Processing';
  payment_date?: string;
  created_at: string;
}

// Audit Log (MongoDB Entity) Interface
export interface AuditLog {
  id: string;
  user_id?: number;
  user_email: string;
  action: string;
  resource: string;
  ip_address?: string;
  details?: Record<string, unknown>;
  timestamp: string;
}

// Login Log (MongoDB Entity) Interface
export interface LoginLog {
  id: string;
  user_email: string;
  ip_address: string;
  user_agent: string;
  status: 'SUCCESS' | 'FAILED';
  timestamp: string;
}

// System Notification Interface
export interface Notification {
  id: string;
  recipient_email: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}

// Dashboard Analytics Summary Data
export interface DashboardStats {
  employee_count: number;
  department_count: number;
  today_attendance_count: number;
  absent_count: number;
  total_salary_expense: number;
  attendance_rate_percentage: number;
  latest_employees: Employee[];
  recent_activities: AuditLog[];
  department_distribution: { name: string; count: number }[];
  monthly_salary_trend: { month: string; amount: number }[];
  attendance_breakdown: { status: string; count: number }[];
}

// Generic API Response Wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// Paginated API Response Wrapper
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
