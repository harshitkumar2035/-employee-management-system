import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, UserPlus, Mail, Phone, Briefcase, DollarSign, Calendar, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { employeeService } from '@/services/employeeService';
import { departmentService } from '@/services/departmentService';
import { Department } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Card } from '@/components/common/Card';

const createEmployeeSchema = z.object({
  first_name: z.string().min(2, 'First name is required'),
  last_name: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(7, 'Phone number must be at least 7 characters'),
  designation: z.string().min(2, 'Designation is required'),
  joining_date: z.string().min(1, 'Joining date is required'),
  salary: z.coerce.number().min(0, 'Salary must be a positive number'),
  department_id: z.coerce.number().min(1, 'Please select a department'),
  status: z.enum(['Active', 'Inactive']),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
});

type CreateEmployeeFormData = z.infer<typeof createEmployeeSchema>;

export const CreateEmployeePage: React.FC = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEmployeeFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createEmployeeSchema) as any,
    defaultValues: {
      status: 'Active',
      joining_date: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
  }, []);

  const onSubmit = async (data: CreateEmployeeFormData) => {
    setIsLoading(true);
    try {
      await employeeService.createEmployee(data);
      toast.success('Employee created successfully!');
      navigate('/employees');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || 'Failed to create employee');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/employees')}>
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Onboard New Employee</h1>
          <p className="text-sm text-slate-400">Fill in employee credentials, department assignment, and salary</p>
        </div>
      </div>

      <Card className="glass-card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" placeholder="Jane" error={errors.first_name?.message} {...register('first_name')} />
            <Input label="Last Name" placeholder="Smith" error={errors.last_name?.message} {...register('last_name')} />
            <Input label="Email Address" type="email" placeholder="jane@company.com" icon={Mail} error={errors.email?.message} {...register('email')} />
            <Input label="Phone Number" placeholder="+1 (555) 000-0000" icon={Phone} error={errors.phone?.message} {...register('phone')} />
            <Input label="Designation / Role" placeholder="Senior Frontend Engineer" icon={Briefcase} error={errors.designation?.message} {...register('designation')} />
            <Select
              label="Department Assignment"
              options={[
                { label: '-- Select Department --', value: '' },
                ...departments.map((d) => ({ label: d.name, value: d.id })),
              ]}
              error={errors.department_id?.message}
              {...register('department_id')}
            />
            <Input label="Base Salary ($)" type="number" step="0.01" icon={DollarSign} error={errors.salary?.message} {...register('salary')} />
            <Input label="Joining Date" type="date" icon={Calendar} error={errors.joining_date?.message} {...register('joining_date')} />
            <Select
              label="Status"
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
              ]}
              error={errors.status?.message}
              {...register('status')}
            />
            <Input label="Emergency Contact" placeholder="+1 (555) 999-9999" error={errors.emergency_contact?.message} {...register('emergency_contact')} />
          </div>

          <Input label="Residential Address" placeholder="123 Corporate Blvd, Suite 400" icon={MapPin} error={errors.address?.message} {...register('address')} />

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => navigate('/employees')}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isLoading} icon={UserPlus}>
              Create Employee Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
