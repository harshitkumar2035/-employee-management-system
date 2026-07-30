"""
Main FastAPI Application Entrypoint.
Initializes CORS, exception handlers, database lifecycle listeners, router mounts, static files, and seed data.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import (
    AppException, custom_app_exception_handler,
    validation_exception_handler, global_exception_handler
)
from app.database.mysql import init_mysql_db, SessionLocal
from app.database.mongodb import connect_to_mongo, close_mongo_connection
from app.models.user import User, UserRole
from app.models.department import Department
from app.core.security import hash_password

# Import Routers
from app.routes.auth_routes import router as auth_router
from app.routes.employee_routes import router as employee_router
from app.routes.department_routes import router as department_router
from app.routes.attendance_routes import router as attendance_router
from app.routes.leave_routes import router as leave_router
from app.routes.salary_routes import router as salary_router
from app.routes.dashboard_routes import router as dashboard_router
from app.routes.log_routes import router as log_router


def seed_initial_data():
    """Seeds default Admin user and initial Departments if tables are empty."""
    db = SessionLocal()
    try:
        # Check Admin User
        admin_email = "admin@company.com"
        admin_user = db.query(User).filter(User.email == admin_email).first()
        if not admin_user:
            logger.info("Seeding initial Super Admin user...")
            new_admin = User(
                email=admin_email,
                hashed_password=hash_password("Admin@123456"),
                first_name="Super",
                last_name="Admin",
                role=UserRole.ADMIN,
                is_active=True
            )
            db.add(new_admin)
            db.commit()
            logger.info("Admin user seeded: admin@company.com / Admin@123456")

        # Check Initial Departments
        if db.query(Department).count() == 0:
            logger.info("Seeding default departments...")
            default_depts = [
                Department(name="Engineering", code="ENG", description="Software Architecture & Development", manager_name="Alex Turner"),
                Department(name="Human Resources", code="HR", description="People Operations & Talent Acquisition", manager_name="Sarah Jenkins"),
                Department(name="Finance & Payroll", code="FIN", description="Accounting & Payroll Management", manager_name="Michael Scott"),
                Department(name="Marketing", code="MKT", description="Brand & Digital Growth", manager_name="Emily Watson"),
            ]
            db.add_all(default_depts)
            db.commit()
            logger.info("Default departments seeded successfully.")
    except Exception as e:
        logger.warning(f"Notice during initial data seeding: {str(e)}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """FastAPI Async Lifespan context manager for database connection startup and shutdown."""
    logger.info("Starting Enterprise Employee Management System Backend...")
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # 1. Initialize MySQL ORM Tables
    init_mysql_db()
    
    # 2. Seed default admin & departments
    seed_initial_data()
    
    # 3. Connect to MongoDB Async Driver
    await connect_to_mongo()
    
    yield
    
    # Clean shutdown
    await close_mongo_connection()
    logger.info("Application shutdown complete.")


# Instantiate FastAPI Application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Uploads Folder for Profile Pictures / Avatars
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Register Exception Handlers
app.add_exception_handler(AppException, custom_app_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, global_exception_handler)

# Include API V1 Routers
api_v1_router = FastAPI()
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(employee_router, prefix=settings.API_V1_STR)
app.include_router(department_router, prefix=settings.API_V1_STR)
app.include_router(attendance_router, prefix=settings.API_V1_STR)
app.include_router(leave_router, prefix=settings.API_V1_STR)
app.include_router(salary_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(log_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["Health Check"])
async def root():
    """API Health Check & Status Endpoint."""
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "documentation": "/docs"
    }