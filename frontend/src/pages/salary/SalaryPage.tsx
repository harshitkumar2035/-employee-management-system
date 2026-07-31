import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Download, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';
import { salaryService } from '@/services/salaryService';
import { employeeService } from '@/services/employeeService';
import { Salary, Employee } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Modal } from '@/components/common/Modal';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';

const salarySchema = z.object({
  employee_id: z.coerce.number().min(1, 'Please select an employee'),
  month: z.string().min(2, 'Month is required'),
  base_salary: z.coerce.number().min(0, 'Base salary must be positive'),
  allowances: z.coerce.number().min(0, 'Allowances must be positive'),
  deductions: z.coerce.number().min(0, 'Deductions must be positive'),
});

type SalaryFormData = z.infer<typeof salarySchema>;

export const SalaryPage: React.FC = () => {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SalaryFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(salarySchema) as any,
    defaultValues: {
      month: 'July 2026',
      allowances: 0,
      deductions: 0,
    },
  });

  const selectedEmployeeId = watch('employee_id');

  const fetchSalaries = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await salaryService.getSalaries();
      setSalaries(data);
    } catch {
      toast.error('Failed to load salary slips');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    employeeService.getEmployees({ limit: 100 }).then((res) => setEmployees(res.items)).catch(console.error);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching pattern
  useEffect(() => {
    fetchSalaries();
  }, [fetchSalaries]);

  useEffect(() => {
    if (selectedEmployeeId) {
      const emp = employees.find((e) => e.id === Number(selectedEmployeeId));
      if (emp) {
        setValue('base_salary', emp.salary / 12);
      }
    }
  }, [selectedEmployeeId, employees, setValue]);

  const onSubmit = async (data: SalaryFormData) => {
    setIsSubmitting(true);
    try {
      await salaryService.generateSalary(data);
      toast.success('Payslip generated successfully');
      setIsModalOpen(false);
      reset();
      fetchSalaries();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || 'Payslip generation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkAsPaid = async (id: number) => {
    try {
      await salaryService.updatePaymentStatus(id, 'Paid', new Date().toISOString().split('T')[0]);
      toast.success('Disbursement marked as Paid');
      fetchSalaries();
    } catch {
      toast.error('Failed to update payment status');
    }
  };

  const downloadPDFSlip = (sal: Salary) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text('OFFICIAL PAYSLIP', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Company: Enterprise EMS Inc.`, 14, 28);
    doc.text(`Employee Name: ${sal.employee_name}`, 14, 34);
    doc.text(`Pay Period: ${sal.month}`, 14, 40);

    autoTable(doc, {
      startY: 50,
      head: [['Earning / Deduction Component', 'Amount ($)']],
      body: [
        ['Base Salary', `$${sal.base_salary.toLocaleString()}`],
        ['Allowances', `+$${sal.allowances.toLocaleString()}`],
        ['Tax & Benefits Deductions', `-$${sal.deductions.toLocaleString()}`],
        ['NET PAYABLE DISBURSEMENT', `$${sal.net_salary.toLocaleString()}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });

    doc.save(`Payslip_${sal.employee_name.replace(/\s+/g, '_')}_${sal.month}.pdf`);
    toast.success('PDF Payslip downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Payroll & Salary Slips</h1>
          <p className="text-sm text-slate-400">Monthly compensation calculation, allowances, deductions, and PDF slips</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Generate Payslip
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
                <th className="py-3.5 px-4">Month</th>
                <th className="py-3.5 px-4">Base Salary</th>
                <th className="py-3.5 px-4">Net Salary</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {salaries.map((sal) => (
                <tr key={sal.id} className="hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-semibold text-slate-200">{sal.employee_name}</td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">{sal.month}</td>
                  <td className="py-3.5 px-4 text-slate-300">${sal.base_salary.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-400">${sal.net_salary.toLocaleString()}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={sal.payment_status === 'Paid' ? 'success' : 'warning'}>{sal.payment_status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {sal.payment_status !== 'Paid' && (
                        <button
                          onClick={() => handleMarkAsPaid(sal.id)}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition"
                          title="Mark as Paid"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => downloadPDFSlip(sal)}
                        className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                        title="Download PDF Slip"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Generate Monthly Payslip">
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

          <Input label="Pay Month" placeholder="July 2026" error={errors.month?.message} {...register('month')} />
          <Input label="Base Monthly Salary ($)" type="number" step="0.01" error={errors.base_salary?.message} {...register('base_salary')} />
          <Input label="Allowances ($)" type="number" step="0.01" error={errors.allowances?.message} {...register('allowances')} />
          <Input label="Deductions ($)" type="number" step="0.01" error={errors.deductions?.message} {...register('deductions')} />

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Generate Payslip
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
