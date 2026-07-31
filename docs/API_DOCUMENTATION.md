# Enterprise Employee Management System - REST API Documentation

**Base API URL:** `http://localhost:8000/api/v1`  
**API Version:** `v1.0.0`  
**Authentication Type:** JSON Web Token (JWT) Bearer Token  
**Header Format:** `Authorization: Bearer <access_token>`

---

## Table of Contents
1. [Authentication Endpoints](#1-authentication-endpoints)
2. [Employee Management Endpoints](#2-employee-management-endpoints)
3. [Department Endpoints](#3-department-endpoints)
4. [Attendance Endpoints](#4-attendance-endpoints)
5. [Leave Management Endpoints](#5-leave-management-endpoints)
6. [Salary & Payroll Endpoints](#6-salary--payroll-endpoints)
7. [Dashboard & Analytics Endpoints](#7-dashboard--analytics-endpoints)
8. [Audit & Activity Log Endpoints](#8-audit--activity-log-endpoints)
9. [HTTP Status Codes](#9-http-status-codes)

---

## 1. Authentication Endpoints

### 1.1 Register User Account

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/register`
- **Auth Required:** No
- **Request Body:**
```json
{
  "email": "employee@company.com",
  "password": "Password@123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "EMPLOYEE"
}
```
- **Response Code:** `201 Created`
- **Response Body:**
```json
{
  "id": 2,
  "email": "employee@company.com",
  "first_name": "John",
  "last_name": "Doe",
  "role": "EMPLOYEE",
  "is_active": true,
  "created_at": "2026-07-31T09:30:00Z"
}
```

### 1.2 User Login

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Auth Required:** No
- **Request Body:**
```json
{
  "email": "admin@company.com",
  "password": "Admin@123456"
}
```
- **Response Code:** `200 OK`
- **Response Body:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "admin@company.com",
    "first_name": "Super",
    "last_name": "Admin",
    "role": "ADMIN"
  }
}
```

### 1.3 Get Authenticated Profile

- **Method:** `GET`
- **Endpoint:** `/api/v1/auth/me`
- **Auth Required:** Yes
- **Headers:** `Authorization: Bearer <token>`
- **Response Code:** `200 OK`

---

## 2. Employee Management Endpoints

### 2.1 List Employees (Paginated & Filtered)

- **Method:** `GET`
- **Endpoint:** `/api/v1/employees`
- **Auth Required:** Yes
- **Query Parameters:**
  - `page` (int, default=1)
  - `limit` (int, default=10)
  - `search` (string, optional)
  - `department_id` (int, optional)
  - `status` (string, optional — `Active` / `Inactive`)
- **Response Code:** `200 OK`
```json
{
  "items": [...],
  "total": 48,
  "page": 1,
  "limit": 10,
  "total_pages": 5
}
```

### 2.2 Get Employee Details

- **Method:** `GET`
- **Endpoint:** `/api/v1/employees/{employee_id}`
- **Auth Required:** Yes
- **Response Code:** `200 OK`

### 2.3 Create Employee

- **Method:** `POST`
- **Endpoint:** `/api/v1/employees`
- **Auth Required:** Yes (Roles: ADMIN, HR)
- **Request Body:**
```json
{
  "first_name": "Bob",
  "last_name": "Martin",
  "email": "bob@company.com",
  "phone": "+1555234567",
  "designation": "Frontend Specialist",
  "joining_date": "2026-06-01",
  "salary": 85000.0,
  "department_id": 1,
  "status": "Active"
}
```
- **Response Code:** `201 Created`

### 2.4 Update Employee

- **Method:** `PUT`
- **Endpoint:** `/api/v1/employees/{employee_id}`
- **Auth Required:** Yes (Roles: ADMIN, HR)
- **Response Code:** `200 OK`

### 2.5 Delete Employee

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/employees/{employee_id}`
- **Auth Required:** Yes (Role: ADMIN)
- **Response Code:** `204 No Content`

### 2.6 Bulk Delete Employees

- **Method:** `POST`
- **Endpoint:** `/api/v1/employees/bulk-delete`
- **Auth Required:** Yes (Role: ADMIN)
- **Request Body:**
```json
{
  "employee_ids": [5, 6, 7]
}
```

### 2.7 Upload Employee Avatar

- **Method:** `POST`
- **Endpoint:** `/api/v1/employees/{employee_id}/avatar`
- **Content-Type:** `multipart/form-data`
- **Form Data:** `file` (Image: PNG, JPEG, WEBP)
- **Response Code:** `200 OK`

### 2.8 Export Employees to CSV

- **Method:** `GET`
- **Endpoint:** `/api/v1/employees/export/csv`
- **Auth Required:** Yes
- **Response Header:** `Content-Type: text/csv`

---

## 3. Department Endpoints

### 3.1 List Departments
- `GET /api/v1/departments` — Returns all departments with employee counts.

### 3.2 Create Department
- `POST /api/v1/departments` — Creates a new department (ADMIN, HR).

### 3.3 Update Department
- `PUT /api/v1/departments/{department_id}` — Updates department details.

### 3.4 Delete Department
- `DELETE /api/v1/departments/{department_id}` — Deletes a department (ADMIN).

---

## 4. Attendance Endpoints

### 4.1 Mark Attendance
- `POST /api/v1/attendance` — Records daily check-in/check-out.

### 4.2 Get Daily Attendance
- `GET /api/v1/attendance?target_date=2026-07-31` — Fetches attendance for a date.

---

## 5. Leave Management Endpoints

### 5.1 List Leave Requests
- `GET /api/v1/leaves` — Returns all leave requests.

### 5.2 Apply for Leave
- `POST /api/v1/leaves` — Submits a leave application.

### 5.3 Update Leave Status
- `PATCH /api/v1/leaves/{leave_id}/status` — Approves or rejects a leave (ADMIN, HR).

---

## 6. Salary & Payroll Endpoints

### 6.1 List Salary Records
- `GET /api/v1/salaries` — Returns all salary/payslip records.

### 6.2 Generate Payslip
- `POST /api/v1/salaries` — Generates a monthly payslip.

### 6.3 Update Payment Status
- `PATCH /api/v1/salaries/{salary_id}/payment` — Marks salary as Paid.

---

## 7. Dashboard & Analytics Endpoints

### 7.1 Get Dashboard Stats
- `GET /api/v1/dashboard` — Returns aggregated KPIs, charts, and recent activities.

---

## 8. Audit & Activity Log Endpoints

### 8.1 Fetch Audit Logs
- `GET /api/v1/logs/audit?limit=50` — Security audit trail from MongoDB.

### 8.2 Fetch Login Logs
- `GET /api/v1/logs/login` — Login attempt history.

---

## 9. HTTP Status Codes

| Code | Meaning | Description |
|---|---|---|
| `200 OK` | Success | Request succeeded |
| `201 Created` | Resource Created | Record created |
| `204 No Content` | Deleted | Resource deleted |
| `400 Bad Request` | Validation Error | Invalid input |
| `401 Unauthorized` | Auth Required | Missing/expired JWT |
| `403 Forbidden` | Access Denied | Insufficient role |
| `404 Not Found` | Not Found | Resource doesn't exist |
| `422 Unprocessable` | Validation Error | Pydantic constraint violated |
| `500 Server Error` | Internal Error | Unexpected server error |
