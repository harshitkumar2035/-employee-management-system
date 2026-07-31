import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User as UserIcon, Upload, Mail, Phone, Calendar, DollarSign, Building2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { employeeService } from '@/services/employeeService';
import { Employee } from '@/types';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';

export const EmployeeDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const fetchEmployee = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await employeeService.getEmployeeById(Number(id));
      setEmployee(data);
    } catch {
      toast.error('Failed to load employee details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching pattern
  useEffect(() => {
    fetchEmployee();
  }, [fetchEmployee]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    setIsUploading(true);
    try {
      const res = await employeeService.uploadAvatar(Number(id), file);
      toast.success('Avatar uploaded successfully');
      setEmployee((prev) => (prev ? { ...prev, avatar_url: res.avatar_url } : null));
    } catch {
      toast.error('Avatar upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading || !employee) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/employees')}>
          Back to Directory
        </Button>
        <Button variant="secondary" onClick={() => navigate(`/employees/${employee.id}/edit`)}>
          Edit Profile
        </Button>
      </div>

      {/* Main Profile Card */}
      <Card className="glass-card">
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-800">
          <div className="relative group">
            <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-blue-500/40 flex items-center justify-center overflow-hidden shadow-xl">
              {employee.avatar_url ? (
                <img src={employee.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-12 h-12 text-slate-400" />
              )}
            </div>
            <label className="absolute inset-0 bg-slate-950/70 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
              <Upload className="w-6 h-6 text-blue-400" />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploading} />
            </label>
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <h2 className="text-2xl font-bold text-slate-100">{employee.full_name}</h2>
              <Badge variant={employee.status === 'Active' ? 'success' : 'danger'}>{employee.status}</Badge>
            </div>
            <p className="text-sm font-medium text-blue-400 mt-0.5">{employee.designation}</p>
            <p className="text-xs text-slate-400 mt-1 font-mono">Code: {employee.employee_code}</p>
          </div>
        </div>

        {/* Detailed Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 text-sm">
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Personal Information</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-slate-300">
                <Mail className="w-4 h-4 text-blue-400" />
                <span>{employee.email}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <Phone className="w-4 h-4 text-blue-400" />
                <span>{employee.phone}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>{employee.address || 'No address specified'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Employment Details</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-slate-300">
                <Building2 className="w-4 h-4 text-blue-400" />
                <span>Department: {employee.department_name || 'N/A'}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>Joined: {employee.joining_date}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <DollarSign className="w-4 h-4 text-blue-400" />
                <span>Base Salary: ${employee.salary.toLocaleString()} / year</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
