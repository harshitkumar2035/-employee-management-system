# Enterprise Employee Management System - Local Setup Guide

This guide provides step-by-step instructions to configure, initialize, and execute both the **FastAPI Backend** and **React Vite Frontend** for the Enterprise Employee Management System.

---

## System Requirements & Prerequisites

Ensure the following tools are installed on your machine before setup:

- **Python:** Version `3.11` or higher
- **Node.js:** Version `18.0` or higher (`npm` v9+)
- **MySQL Server:** Version `8.0` or higher (Running on port `3306`)
- **MongoDB:** Version `6.0` or higher (Running on port `27017`)
- **Git:** Latest version

---

## 1. Database Setup Instructions

### Option A: MySQL Schema Initialization (Manual)
1. Log into your local MySQL terminal or workbench:
   ```bash
   mysql -u root -p
   ```
2. Execute the schema file located in `database/schema.sql`:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   *Note: This creates the `employee_management_system` database and tables, and seeds the initial admin user and departments.*

### Option B: Automatic ORM Initialization
The FastAPI backend automatically creates missing MySQL tables and seeds initial default data (Super Admin & Departments) on server startup!

---

## 2. Backend Setup Steps (FastAPI)

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Create and Activate Python Virtual Environment
- **Windows (PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```
- **Linux / macOS:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Configure Environment Variables
Create or verify the `.env` file in `backend/.env`:
```env
# Application Configuration
PROJECT_NAME="Enterprise Employee Management System"
VERSION="1.0.0"
ENVIRONMENT="development"
DEBUG=True

# Security Settings
SECRET_KEY="e78f9a2b4c1d6e3f5a0b8c4d2e6f1a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=1440
REFRESH_TOKEN_EXPIRE_DAYS=7

# Primary Database: MySQL Configuration
MYSQL_HOST="localhost"
MYSQL_PORT=3306
MYSQL_USER="root"
MYSQL_PASSWORD="rootpassword"
MYSQL_DB="employee_management_system"
DATABASE_URL="mysql+pymysql://root:rootpassword@localhost:3306/employee_management_system?charset=utf8mb4"

# Secondary Database: MongoDB Configuration (Audit Logs)
MONGODB_URL="mongodb://localhost:27017"
MONGODB_DB_NAME="employee_logs_db"

# Upload Configuration
UPLOAD_DIR="static/uploads"
MAX_UPLOAD_SIZE_MB=5
```

### Step 5: Start Backend Development Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- API Endpoint: `http://localhost:8000`
- Interactive OpenAPI Swagger Docs: `http://localhost:8000/docs`
- ReDoc Documentation: `http://localhost:8000/redoc`

---

## 3. Frontend Setup Steps (React + Vite + Tailwind CSS)

### Step 1: Navigate to Frontend Directory
```bash
cd ../frontend
```

### Step 2: Install Node Packages
```bash
npm install
```

### Step 3: Configure Environment Variables
Create or verify the `.env` file in `frontend/.env`:
```env
VITE_API_BASE_URL="http://localhost:8000/api/v1"
VITE_APP_TITLE="Enterprise Employee Management System"
```

### Step 4: Start Frontend Development Server
```bash
npm run dev
```
- Web Application URL: `http://localhost:5173`

---

## 4. Default Credentials

Upon first launching the backend application, the database is auto-seeded with default system administrator credentials:

| Role | Email | Default Password |
|---|---|---|
| **Super Admin** | `admin@company.com` | `Admin@123456` |

---

## 5. Environment Variable Reference

### Backend (`backend/.env`)
| Key | Default Value | Description |
|---|---|---|
| `PROJECT_NAME` | `"Enterprise Employee Management System"` | Service Display Name |
| `DATABASE_URL` | `"mysql+pymysql://root:rootpassword@localhost:3306/employee_management_system"` | MySQL SQLAlchemy Connection URI |
| `MONGODB_URL` | `"mongodb://localhost:27017"` | MongoDB Audit Logs Connection URL |
| `SECRET_KEY` | Hex String | Secret Key for JWT Signing |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | JWT Expiry (24 Hours) |
| `UPLOAD_DIR` | `"static/uploads"` | Path for Profile Avatars |

### Frontend (`frontend/.env`)
| Key | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `"http://localhost:8000/api/v1"` | Backend API Base URL |
| `VITE_APP_TITLE` | `"Enterprise Employee Management System"` | App Header Title |
