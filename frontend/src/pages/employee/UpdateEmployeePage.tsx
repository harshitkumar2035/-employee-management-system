import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Save, Mail, Phone, Briefcase, DollarSign, Calendar, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { employeeService } from '@/services/employeeService';
import { departmentService } from '@/services/departmentService';
import { Department } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Card } from '@/components/common/Card';
import { Skeleton } from '@/components/common/Skeleton';

const updateEmployeeSchema = z.object({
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

type UpdateEmployeeFormData = z.infer<typeof updateEmployeeSchema>;

export const UpdateEmployeePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateEmployeeFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(updateEmployeeSchema) as any,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const depts = await departmentService.getDepartments();
        setDepartments(depts);
        if (id) {
          const emp = await employeeService.getEmployeeById(Number(id));
          reset({
            first_name: emp.first_name,
            last_name: emp.last_name,
            email: emp.email,
            phone: emp.phone,
            designation: emp.designation,
            joining_date: emp.joining_date,
            salary: emp.salary,
            department_id: emp.department_id,
            status: emp.status,
            address: emp.address || '',
            emergency_contact: emp.emergency_contact || '',
          });
        }
      } catch {
        toast.error('Failed to load employee details');
      } finally {
        setIsFetching(false);
      }
    };
    loadData();
  }, [id, reset]);

  const onSubmit = async (data: UpdateEmployeeFormData) => {
    if (!id) return;
    setIsLoading(true);
    try {
      await employeeService.updateEmployee(Number(id), data);
      toast.success('Employee updated successfully!');
      navigate('/employees');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(axiosErr.response?.data?.error?.message || 'Failed to update employee');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/employees')}>
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Update Employee Record</h1>
          <p className="text-sm text-slate-400">Modify employee profile details, department, or salary structure</p>
        </div>
      </div>

      <Card className="glass-card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" error={errors.first_name?.message} {...register('first_name')} />
            <Input label="Last Name" error={errors.last_name?.message} {...register('last_name')} />
            <Input label="Email Address" type="email" icon={Mail} error={errors.email?.message} {...register('email')} />
            <Input label="Phone Number" icon={Phone} error={errors.phone?.message} {...register('phone')} />
            <Input label="Designation" icon={Briefcase} error={errors.designation?.message} {...register('designation')} />
            <Select
              label="Department Assignment"
              options={departments.map((d) => ({ label: d.name, value: d.id }))}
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
            <Input label="Emergency Contact" error={errors.emergency_contact?.message} {...register('emergency_contact')} />
          </div>

          <Input label="Residential Address" icon={MapPin} error={errors.address?.message} {...register('address')} />

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
            <Button variant="ghost" type="button" onClick={() => navigate('/employees')}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isLoading} icon={Save}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
