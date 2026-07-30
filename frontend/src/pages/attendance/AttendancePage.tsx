import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { attendanceService } from '@/services/attendanceService';
import { employeeService } from '@/services/employeeService';
import { Attendance, Employee, AttendanceStatus } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Modal } from '@/components/common/Modal';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';

const attSchema = z.object({
  employee_id: z.coerce.number().min(1, 'Please select an employee'),
  date: z.string().min(1, 'Date is required'),
  status: z.enum(['Present', 'Absent', 'Half Day', 'On Leave', 'Late']),
  notes: z.string().optional(),
});

type AttFormData = z.infer<typeof attSchema>;

export const AttendancePage: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [targetDate, setTargetDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AttFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(attSchema) as any,
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      status: 'Present',
    },
  });

  const fetchAttendance = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await attendanceService.getAttendance(targetDate);
      setAttendances(data);
    } catch {
      toast.error('Failed to load attendance logs');
    } finally {
      setIsLoading(false);
    }
  }, [targetDate]);

  useEffect(() => {
    employeeService.getEmployees({ limit: 100 }).then((res) => setEmployees(res.items)).catch(console.error);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching pattern
  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const onSubmit = async (data: AttFormData) => {
    setIsSubmitting(true);
    try {
      await attendanceService.markAttendance(data);
      toast.success('Attendance marked successfully');
      setIsModalOpen(false);
      reset();
      fetchAttendance();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || 'Failed to mark attendance');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case 'Present': return <Badge variant="success">Present</Badge>;
      case 'Absent': return <Badge variant="danger">Absent</Badge>;
      case 'Half Day': return <Badge variant="warning">Half Day</Badge>;
      case 'On Leave': return <Badge variant="purple">On Leave</Badge>;
      case 'Late': return <Badge variant="warning">Late</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Attendance Tracking</h1>
          <p className="text-sm text-slate-400">Daily check-in logs, absenteeism, and workforce availability</p>
        </div>

        <div className="flex items-center space-x-3">
          <Input
            type="date"
            icon={Calendar}
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-auto"
          />
          <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Mark Attendance
          </Button>
        </div>
      </div>

      {/* Attendance Log Table */}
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
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {attendances.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-500">
                    No attendance records marked for {targetDate}
                  </td>
                </tr>
              ) : (
                attendances.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">{att.employee_name}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">{att.date}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(att.status)}</td>
                    <td className="py-3.5 px-4 text-slate-400">{att.notes || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Mark Attendance Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Mark Daily Attendance">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Select Employee"
            options={[
              { label: '-- Select Employee --', value: '' },
              ...employees.map((e) => ({ label: `${e.full_name} (${e.employee_code})`, value: e.id })),
            ]}
            error={errors.employee_id?.message}
            {...register('employee_id')}
          />

          <Input label="Attendance Date" type="date" error={errors.date?.message} {...register('date')} />

          <Select
            label="Attendance Status"
            options={[
              { label: 'Present', value: 'Present' },
              { label: 'Absent', value: 'Absent' },
              { label: 'Half Day', value: 'Half Day' },
              { label: 'On Leave', value: 'On Leave' },
              { label: 'Late', value: 'Late' },
            ]}
            error={errors.status?.message}
            {...register('status')}
          />

          <Input label="Notes / Comments" placeholder="Reason or late note..." error={errors.notes?.message} {...register('notes')} />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Submit Attendance
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
