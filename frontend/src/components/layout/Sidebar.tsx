import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  FileText,
  DollarSign,
  User,
  Settings,
  Bell,
  Activity,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Employees', path: '/employees', icon: Users, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Departments', path: '/departments', icon: Building2, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Attendance', path: '/attendance', icon: CalendarCheck, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Leave Management', path: '/leaves', icon: FileText, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Payroll & Salary', path: '/salaries', icon: DollarSign, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Notifications', path: '/notifications', icon: Bell, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Activity Logs', path: '/logs', icon: Activity, roles: ['ADMIN', 'HR'] },
    { label: 'Profile', path: '/profile', icon: User, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { label: 'Settings', path: '/settings', icon: Settings, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
  ];

  const userRole = user?.role || 'EMPLOYEE';
  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-slate-900/90 backdrop-blur-xl border-r border-slate-800/80 flex flex-col justify-between`}
    >
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 shrink-0">
              EMS
            </div>
            {!isCollapsed && (
              <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent truncate">
                Enterprise
              </span>
            )}
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/60 transition"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-140px)]">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3.5 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                    isActive
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span className="ml-3 truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer & Logout */}
      <div className="p-3 border-t border-slate-800/80">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-3.5 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
        >
          <LogOut className="w-5 h-5 text-red-400 shrink-0" />
          {!isCollapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </aside>
  );
};
