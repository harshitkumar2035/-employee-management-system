-- =============================================
-- Employee Management System - Database Schema
-- Database: MySQL 8.0+
-- Author: Enterprise EMS Team
-- =============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS `employee_management_system`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `employee_management_system`;

-- =============================================
-- 1. Users Table (Authentication & RBAC)
-- =============================================
CREATE TABLE IF NOT EXISTS `users` (
  `id`              INT AUTO_INCREMENT PRIMARY KEY,
  `email`           VARCHAR(255) NOT NULL UNIQUE,
  `hashed_password` VARCHAR(255) NOT NULL,
  `first_name`      VARCHAR(100) NOT NULL,
  `last_name`       VARCHAR(100) NOT NULL,
  `role`            ENUM('ADMIN', 'HR', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
  `is_active`       BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 2. Departments Table
-- =============================================
CREATE TABLE IF NOT EXISTS `departments` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `name`          VARCHAR(150) NOT NULL,
  `code`          VARCHAR(20) NOT NULL UNIQUE,
  `description`   TEXT DEFAULT NULL,
  `manager_name`  VARCHAR(200) DEFAULT NULL,
  `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_departments_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 3. Employees Table
-- =============================================
CREATE TABLE IF NOT EXISTS `employees` (
  `id`                INT AUTO_INCREMENT PRIMARY KEY,
  `employee_code`     VARCHAR(20) NOT NULL UNIQUE,
  `first_name`        VARCHAR(100) NOT NULL,
  `last_name`         VARCHAR(100) NOT NULL,
  `email`             VARCHAR(255) NOT NULL UNIQUE,
  `phone`             VARCHAR(30) NOT NULL,
  `designation`       VARCHAR(150) NOT NULL,
  `department_id`     INT NOT NULL,
  `salary`            DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  `joining_date`      DATE NOT NULL,
  `status`            ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `address`           TEXT DEFAULT NULL,
  `emergency_contact` VARCHAR(30) DEFAULT NULL,
  `avatar_url`        VARCHAR(500) DEFAULT NULL,
  `created_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_employees_code` (`employee_code`),
  INDEX `idx_employees_email` (`email`),
  INDEX `idx_employees_department` (`department_id`),
  INDEX `idx_employees_status` (`status`),
  CONSTRAINT `fk_employees_department`
    FOREIGN KEY (`department_id`) REFERENCES `departments`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 4. Attendance Table
-- =============================================
CREATE TABLE IF NOT EXISTS `attendance` (
  `id`          INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` INT NOT NULL,
  `date`        DATE NOT NULL,
  `check_in`    TIME DEFAULT NULL,
  `check_out`   TIME DEFAULT NULL,
  `status`      ENUM('Present', 'Absent', 'Late', 'HalfDay') NOT NULL DEFAULT 'Present',
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_attendance_emp_date` (`employee_id`, `date`),
  INDEX `idx_attendance_date` (`date`),
  CONSTRAINT `fk_attendance_employee`
    FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 5. Leaves Table
-- =============================================
CREATE TABLE IF NOT EXISTS `leaves` (
  `id`          INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` INT NOT NULL,
  `leave_type`  ENUM('Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid') NOT NULL,
  `start_date`  DATE NOT NULL,
  `end_date`    DATE NOT NULL,
  `total_days`  INT NOT NULL DEFAULT 1,
  `reason`      TEXT NOT NULL,
  `status`      ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  `applied_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` DATETIME DEFAULT NULL,
  INDEX `idx_leaves_employee` (`employee_id`),
  INDEX `idx_leaves_status` (`status`),
  INDEX `idx_leaves_dates` (`start_date`, `end_date`),
  CONSTRAINT `fk_leaves_employee`
    FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 6. Salaries Table (Monthly Payroll)
-- =============================================
CREATE TABLE IF NOT EXISTS `salaries` (
  `id`             INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id`    INT NOT NULL,
  `month`          VARCHAR(30) NOT NULL,
  `base_salary`    DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  `allowances`     DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  `deductions`     DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  `net_salary`     DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  `payment_status` ENUM('Pending', 'Paid') NOT NULL DEFAULT 'Pending',
  `payment_date`   DATE DEFAULT NULL,
  `created_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_salaries_employee` (`employee_id`),
  INDEX `idx_salaries_month` (`month`),
  INDEX `idx_salaries_status` (`payment_status`),
  CONSTRAINT `fk_salaries_employee`
    FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Seed Data: Default Admin User
-- Password: Admin@123456 (bcrypt hashed)
-- =============================================
-- NOTE: Initial seeding is handled programmatically
-- by the FastAPI application on first startup.
-- See: backend/app/main.py → seed_initial_data()

-- =============================================
-- MongoDB Collections (Secondary Database)
-- =============================================
-- The following collections are managed by Motor (async MongoDB driver):
--
-- 1. audit_logs     → Security & audit event trail
--    Fields: user_id, user_email, action, resource, ip_address, details, timestamp
--
-- 2. login_logs     → Authentication attempt history
--    Fields: user_email, ip_address, user_agent, status (SUCCESS/FAILED), timestamp
--
-- 3. notifications  → System notification queue
--    Fields: recipient_email, title, message, type, read, created_at
