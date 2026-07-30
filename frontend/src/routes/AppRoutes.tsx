import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { EmployeeListPage } from '@/pages/employee/EmployeeListPage';
import { CreateEmployeePage } from '@/pages/employee/CreateEmployeePage';
import { UpdateEmployeePage } from '@/pages/employee/UpdateEmployeePage';
import { EmployeeDetailsPage } from '@/pages/employee/EmployeeDetailsPage';
import { DepartmentsPage } from '@/pages/department/DepartmentsPage';
import { AttendancePage } from '@/pages/attendance/AttendancePage';
import { LeaveManagementPage } from '@/pages/leave/LeaveManagementPage';
import { SalaryPage } from '@/pages/salary/SalaryPage';
import { ActivityLogsPage } from '@/pages/logs/ActivityLogsPage';
import { NotificationsPage } from '@/pages/notifications/NotificationsPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { SettingsPage } from '@/pages/settings/SettingsPage';

import { NotFoundPage } from '@/pages/status/NotFoundPage';
import { ForbiddenPage } from '@/pages/status/ForbiddenPage';
import { ServerErrorPage } from '@/pages/status/ServerErrorPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Error & Status Pages */}
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="/500" element={<ServerErrorPage />} />

      {/* Protected Routes inside Main Application Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Employee Module */}
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/create" element={<CreateEmployeePage />} />
          <Route path="/employees/:id" element={<EmployeeDetailsPage />} />
          <Route path="/employees/:id/edit" element={<UpdateEmployeePage />} />

          {/* Department Module */}
          <Route path="/departments" element={<DepartmentsPage />} />

          {/* Attendance Module */}
          <Route path="/attendance" element={<AttendancePage />} />

          {/* Leave Management Module */}
          <Route path="/leaves" element={<LeaveManagementPage />} />

          {/* Salary / Payroll Module */}
          <Route path="/salaries" element={<SalaryPage />} />

          {/* Notifications & Logs */}
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/logs" element={<ActivityLogsPage />} />

          {/* Profile & Settings */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Catch-all 404 Route */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};
