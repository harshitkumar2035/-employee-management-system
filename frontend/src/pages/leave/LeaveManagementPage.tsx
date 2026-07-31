import React, { useCallback, useEffect, useState } from 'react';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { leaveService } from '@/services/leaveService';
import { employeeService } from '@/services/employeeService';
import { Leave, Employee, LeaveStatus } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Modal } from '@/components/common/Modal';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';

const leaveSchema = z.object({
  employee_id: z.coerce.number().min(1, 'Please select an employee'),
  leave_type: z.enum(['Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid']),
  start_date: z.string().min(1, 'Start date required'),
  end_date: z.string().min(1, 'End date required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
});

type LeaveFormData = z.infer<typeof leaveSchema>;

export const LeaveManagementPage: React.FC = () => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaveFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(leaveSchema) as any,
    defaultValues: {
      leave_type: 'Annual',
    },
  });

  const fetchLeaves = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await leaveService.getLeaves();
      setLeaves(data);
    } catch {
      toast.error('Failed to load leave requests');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    employeeService.getEmployees({ limit: 100 }).then((res) => setEmployees(res.items)).catch(console.error);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching pattern
  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const onSubmit = async (data: LeaveFormData) => {
    setIsSubmitting(true);
    try {
      await leaveService.applyLeave(data);
      toast.success('Leave request submitted successfully');
      setIsModalOpen(false);
      reset();
      fetchLeaves();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: LeaveStatus) => {
    try {
      await leaveService.updateLeaveStatus(id, status);
      toast.success(`Leave request ${status.toLowerCase()}`);
      fetchLeaves();
    } catch {
      toast.error('Failed to update leave status');
    }
  };

  const getStatusBadge = (status: LeaveStatus) => {
    switch (status) {
      case 'Approved': return <Badge variant="success">Approved</Badge>;
      case 'Pending': return <Badge variant="warning">Pending</Badge>;
      case 'Rejected': return <Badge variant="danger">Rejected</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Leave Management</h1>
          <p className="text-sm text-slate-400">Employee leave requests, approvals, and balance history</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Apply for Leave
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur-md">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4">Leave Type</th>
                <th className="py-3.5 px-4">Dates</th>
                <th className="py-3.5 px-4">Total Days</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Approval Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-semibold text-slate-200">{leave.employee_name}</td>
                  <td className="py-3.5 px-4 text-blue-400 font-medium">{leave.leave_type}</td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">
                    {leave.start_date} → {leave.end_date}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-200">{leave.total_days} days</td>
                  <td className="py-3.5 px-4">{getStatusBadge(leave.status)}</td>
                  <td className="py-3.5 px-4 text-right">
                    {leave.status === 'Pending' && (
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleStatusUpdate(leave.id, 'Approved')}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition"
                          title="Approve Request"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(leave.id, 'Rejected')}
                          className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                          title="Reject Request"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit Leave Application">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Employee"
            options={[
              { label: '-- Select Employee --', value: '' },
              ...employees.map((e) => ({ label: e.full_name, value: e.id })),
            ]}
            error={errors.employee_id?.message}
            {...register('employee_id')}
          />

          <Select
            label="Leave Type"
            options={[
              { label: 'Annual Leave', value: 'Annual' },
              { label: 'Sick Leave', value: 'Sick' },
              { label: 'Casual Leave', value: 'Casual' },
              { label: 'Maternity Leave', value: 'Maternity' },
              { label: 'Paternity Leave', value: 'Paternity' },
              { label: 'Unpaid Leave', value: 'Unpaid' },
            ]}
            error={errors.leave_type?.message}
            {...register('leave_type')}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" error={errors.start_date?.message} {...register('start_date')} />
            <Input label="End Date" type="date" error={errors.end_date?.message} {...register('end_date')} />
          </div>

          <Input label="Reason for Leave" placeholder="Detail reason for absence..." error={errors.reason?.message} {...register('reason')} />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
