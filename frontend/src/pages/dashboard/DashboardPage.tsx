import React, { useEffect, useState } from 'react';
import { Users, Building2, CalendarCheck, UserX, DollarSign, Activity } from 'lucide-react';
import { dashboardService } from '@/services/dashboardService';
import { DashboardStats } from '@/types';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentActivityList } from '@/components/dashboard/RecentActivityList';
import { EmployeeBarChart } from '@/components/charts/EmployeeBarChart';
import { AttendancePieChart } from '@/components/charts/AttendancePieChart';
import { SalaryLineChart } from '@/components/charts/SalaryLineChart';
import { DepartmentAreaChart } from '@/components/charts/DepartmentAreaChart';
import { Skeleton } from '@/components/common/Skeleton';
import { Badge } from '@/components/common/Badge';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load dashboard metrics', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Executive Dashboard Overview</h1>
        <p className="text-sm text-slate-400">Real-time organizational analytics and workforce telemetry</p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Employees"
          value={stats?.employee_count || 0}
          change="+12%"
          isPositive={true}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Departments"
          value={stats?.department_count || 0}
          icon={Building2}
          color="purple"
        />
        <StatCard
          title="Present Today"
          value={stats?.today_attendance_count || 0}
          change={`${stats?.attendance_rate_percentage || 0}%`}
          isPositive={true}
          icon={CalendarCheck}
          color="emerald"
        />
        <StatCard
          title="Absent Count"
          value={stats?.absent_count || 0}
          isPositive={false}
          icon={UserX}
          color="rose"
        />
        <StatCard
          title="Payroll Expense"
          value={`$${(stats?.total_salary_expense || 0).toLocaleString()}`}
          change="+4.2%"
          isPositive={true}
          icon={DollarSign}
          color="amber"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EmployeeBarChart data={stats?.department_distribution || []} />
        <AttendancePieChart data={stats?.attendance_breakdown || []} />
        <SalaryLineChart data={stats?.monthly_salary_trend || []} />
        <DepartmentAreaChart data={stats?.monthly_salary_trend || []} />
      </div>

      {/* Bottom Section: Recent Employees & MongoDB Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Employees Table */}
        <div className="lg:col-span-2 glass-card p-6 border border-slate-800 rounded-2xl">
          <h3 className="text-base font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            Recently Onboarded Employees
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800 uppercase">
                <tr>
                  <th className="py-3 px-3">Code</th>
                  <th className="py-3 px-3">Employee</th>
                  <th className="py-3 px-3">Designation</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.latest_employees?.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-mono text-slate-400">{emp.employee_code}</td>
                    <td className="py-3 px-3 font-medium text-slate-200">{emp.full_name}</td>
                    <td className="py-3 px-3 text-slate-400">{emp.designation}</td>
                    <td className="py-3 px-3 text-slate-300">{emp.department_name || 'N/A'}</td>
                    <td className="py-3 px-3">
                      <Badge variant={emp.status === 'Active' ? 'success' : 'danger'}>{emp.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MongoDB Recent Activity Feed */}
        <RecentActivityList activities={stats?.recent_activities || []} />
      </div>
    </div>
  );
};
