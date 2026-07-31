<div align="center">

# 🏢 Enterprise Employee Management System

### A Production-Ready Full Stack Employee Management Platform

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)](https://typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)](https://mysql.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?logo=mongodb)](https://mongodb.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Built with clean architecture, RBAC, dual-database design, and glassmorphism UI.**

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Default Credentials](#default-credentials)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

A **production-grade** Employee Management System built from scratch using modern web technologies. This system handles complete employee lifecycle management including HR operations, attendance tracking, leave management, payroll processing, security audit logging, and real-time analytics dashboards.

Designed with **clean architecture principles**, **type safety**, **RBAC (Role-Based Access Control)**, and a **dual-database strategy** — MySQL for transactional data and MongoDB for immutable security logs.

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with access & refresh tokens
- bcrypt password hashing (12 salt rounds)
- Role-Based Access Control (Admin, HR, Employee)
- Protected API routes with dependency injection
- Login attempt logging to MongoDB

### 👥 Employee Management
- Full CRUD operations with pagination & filtering
- Auto-generated employee codes (EMP-XXXX)
- Profile avatar upload with file validation
- Department assignment & salary structure
- CSV export functionality
- Bulk delete operations

### 🏢 Department Management
- Department CRUD with unique code validation
- Manager assignment
- Employee count per department
- Cross-referenced with employee records

### 📅 Attendance Tracking
- Daily check-in/check-out recording
- Status tracking (Present, Absent, Late, Half Day)
- Date-based attendance queries
- Employee-wise attendance history

### 🌴 Leave Management
- Multi-type leave application (Annual, Sick, Casual, Maternity, Paternity, Unpaid)
- Manager approval/rejection workflow
- Auto-calculated total leave days
- Leave balance tracking

### 💰 Payroll & Salary
- Monthly payslip generation
- Configurable allowances & deductions
- Net salary auto-calculation
- PDF payslip download (jsPDF)
- Payment status tracking (Pending/Paid)

### 📊 Analytics Dashboard
- Real-time KPI cards (employee count, attendance rate, salary expense)
- Department-wise distribution charts (Recharts)
- Monthly salary trend visualization
- Attendance breakdown analytics
- Recent activity feed from MongoDB

### 🔒 Security & Audit Logging
- Immutable audit trail stored in MongoDB
- Login attempt tracking (SUCCESS/FAILED)
- IP address & user agent logging
- Activity log viewer with refresh

### 🎨 Premium UI/UX
- **Glassmorphism** design system with backdrop-blur effects
- Dark mode with seamless light mode toggle
- Smooth page transitions (Framer Motion)
- Fully responsive design (Mobile → Desktop)
- Toast notifications (react-hot-toast)
- Skeleton loading states
- Empty state illustrations

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI Library |
| TypeScript 5.7 | Type Safety |
| Vite 6 | Build Tool & Dev Server |
| Tailwind CSS 4 | Utility-First Styling |
| React Router DOM 7 | Client-Side Routing |
| Axios | HTTP Client with Interceptors |
| React Hook Form | Performant Form Management |
| Zod | Schema Validation |
| Framer Motion | Animations & Transitions |
| Recharts | Data Visualization Charts |
| TanStack Table | Advanced Data Tables |
| Lucide React | Icon System |
| React Hot Toast | Toast Notifications |
| jsPDF | PDF Payslip Generation |
| Context API | State Management |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | ASGI Web Framework |
| Python 3.11+ | Runtime |
| SQLAlchemy 2.0 | MySQL ORM |
| Pydantic v2 | Request/Response Validation |
| Motor | Async MongoDB Driver |
| PyJWT | JWT Token Management |
| bcrypt | Password Hashing |
| python-dotenv | Environment Configuration |
| python-multipart | File Upload Handling |
| uvicorn | ASGI Server |

### Databases
| Database | Usage |
|---|---|
| MySQL 8.0 | Primary RDBMS (Employees, Departments, Attendance, Leaves, Salaries) |
| MongoDB 7.0 | Secondary NoSQL (Audit Logs, Login Logs, Notifications) |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│              React 19 + TypeScript + Tailwind CSS               │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTP (Axios)
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FastAPI Application                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Routes   │  │  Guards  │  │ Services │  │ Schemas  │       │
│  │(Controllers│  │(JWT Auth)│  │(Business)│  │(Pydantic)│       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└───────────┬─────────────────────────────────────┬───────────────┘
            │                                     │
            ▼                                     ▼
  ┌───────────────────┐                ┌───────────────────┐
  │  MySQL 8.0        │                │  MongoDB 7.0      │
  │  (SQLAlchemy ORM) │                │  (Motor Async)    │
  │                   │                │                   │
  │  • users          │                │  • audit_logs     │
  │  • employees      │                │  • login_logs     │
  │  • departments    │                │  • notifications  │
  │  • attendance     │                │                   │
  │  • leaves         │                │                   │
  │  • salaries       │                │                   │
  └───────────────────┘                └───────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.11+
- **Node.js** 18+
- **MySQL** 8.0+
- **MongoDB** 6.0+
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/harshitkumar2035/employee-management-system.git
cd employee-management-system
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run the server
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Database Setup

```bash
# Import MySQL schema
mysql -u root -p < database/schema.sql

# MongoDB collections are auto-created on first write
# Ensure MongoDB is running on localhost:27017
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
# Application
PROJECT_NAME="Enterprise Employee Management System"
VERSION="1.0.0"
ENVIRONMENT="development"
API_V1_STR="/api/v1"

# MySQL Configuration
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=employee_management_system

# MongoDB Configuration
MONGODB_URL=mongodb://localhost:27017
MONGODB_DATABASE=ems_logs

# JWT Configuration
JWT_SECRET_KEY=your-super-secret-jwt-key-change-in-production
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

# CORS
CORS_ORIGINS=["http://localhost:5173"]

# Upload
UPLOAD_DIR=static/uploads
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## 📖 API Documentation

Once the backend is running, access the interactive API docs:

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

Detailed API documentation is available at [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md).

---

## 🔑 Default Credentials

| Field | Value |
|---|---|
| **Email** | `admin@company.com` |
| **Password** | `Admin@123456` |
| **Role** | Super Admin |

> ⚠️ **Change the default admin password immediately in production!**

---

## 📁 Project Structure

```
employee-management-system/
├── backend/
│   ├── app/
│   │   ├── config/         # Application settings
│   │   ├── core/           # Security, logging, exceptions
│   │   ├── database/       # MySQL (SQLAlchemy) & MongoDB (Motor)
│   │   ├── middleware/     # Auth guards, rate limiting
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── routes/         # API route controllers
│   │   ├── schemas/        # Pydantic v2 validation schemas
│   │   ├── services/       # Business logic layer
│   │   ├── utils/          # Helper utilities
│   │   └── main.py         # FastAPI application entry
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── common/     # Button, Input, Modal, Card, etc.
│   │   │   ├── layout/     # Sidebar, Navbar, MainLayout
│   │   │   ├── dashboard/  # StatCard, Charts, ActivityList
│   │   │   └── tables/     # EmployeeTable, DataTable
│   │   ├── context/        # AuthContext, ThemeContext
│   │   ├── hooks/          # useAuth, useTheme custom hooks
│   │   ├── pages/          # Feature-based page components
│   │   │   ├── auth/       # Login, Register
│   │   │   ├── dashboard/  # Analytics Dashboard
│   │   │   ├── employee/   # CRUD, Details, Avatar
│   │   │   ├── department/ # Department Management
│   │   │   ├── attendance/ # Attendance Tracking
│   │   │   ├── leave/      # Leave Management
│   │   │   ├── salary/     # Payroll & PDF Slips
│   │   │   ├── logs/       # Audit Log Viewer
│   │   │   └── status/     # 404, 500 Error Pages
│   │   ├── routes/         # AppRoutes, ProtectedRoute
│   │   ├── services/       # Axios API service layer
│   │   ├── types/          # TypeScript interfaces
│   │   ├── App.tsx         # Root component
│   │   └── main.tsx        # Vite entry point
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── database/
│   └── schema.sql          # MySQL DDL schema
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── SETUP_GUIDE.md
│
└── README.md
```

---

## 🎨 Design System

The UI follows a **Glassmorphism** design language with:

- **Color Palette**: Slate-based dark theme with blue accent gradients
- **Glass Cards**: `backdrop-blur-md` + semi-transparent backgrounds
- **Typography**: Inter font family via Google Fonts
- **Spacing**: 4px grid system with consistent padding/margins
- **Animations**: Framer Motion page transitions + hover micro-interactions
- **Icons**: Lucide React icon set (consistent stroke width)
- **Responsive**: Mobile-first with Tailwind breakpoints (sm, md, lg, xl)

---

## 🧪 Code Quality

- **TypeScript** strict mode with no `any` types (suppressed only for third-party compatibility)
- **ESLint** with React 19 compiler rules
- **React Hook Form** + **Zod** for type-safe form validation
- **Axios interceptors** for automatic JWT token injection
- **Error boundaries** with typed catch blocks (`unknown` instead of `any`)
- **Custom hooks** (`useAuth`, `useTheme`) for clean component code
- **Service layer pattern** separating API calls from UI logic

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ by Harshit Kumar**

*A portfolio-grade, interview-ready Full Stack Project*

</div>
