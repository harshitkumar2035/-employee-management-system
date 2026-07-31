import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { employeeService } from '@/services/employeeService';
import { departmentService } from '@/services/departmentService';
import { Employee, Department } from '@/types';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { EmployeeTable } from '@/components/tables/EmployeeTable';
import { Skeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

export const EmployeeListPage: React.FC = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters & Pagination State
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  // Bulk Selection & Delete Modal State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await employeeService.getEmployees({
        page,
        limit: 10,
        search,
        department_id: departmentId ? Number(departmentId) : undefined,
        status: status || undefined,
      });
      setEmployees(data.items);
      setTotalPages(data.total_pages);
    } catch {
      toast.error('Failed to load employees list');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, departmentId, status]);

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(console.error);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching pattern
  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleToggleSelectAll = () => {
    if (employees.every((e) => selectedIds.includes(e.id))) {
      setSelectedIds([]);
    } else {
      setSelectedIds(employees.map((e) => e.id));
    }
  };

  const handleConfirmSingleDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await employeeService.deleteEmployee(deleteTargetId);
      toast.success('Employee deleted successfully');
      setDeleteTargetId(null);
      fetchEmployees();
    } catch {
      toast.error('Failed to delete employee');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsDeleting(true);
    try {
      await employeeService.bulkDeleteEmployees(selectedIds);
      toast.success(`Successfully deleted ${selectedIds.length} employees`);
      setSelectedIds([]);
      fetchEmployees();
    } catch {
      toast.error('Bulk deletion failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Employee Directory</h1>
          <p className="text-sm text-slate-400">Manage workforce, roles, profiles, and salary structures</p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Download} onClick={() => employeeService.exportCSV()}>
            Export CSV
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => navigate('/employees/create')}>
            Add Employee
          </Button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="glass-card p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 w-full">
          <Input
            placeholder="Search by name, code, designation, email..."
            icon={Search}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <Select
            options={[
              { label: 'All Departments', value: '' },
              ...departments.map((d) => ({ label: d.name, value: d.id })),
            ]}
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setPage(1);
            }}
          />

          <Select
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ]}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          />

          {selectedIds.length > 0 && (
            <Button variant="danger" icon={Trash2} onClick={handleBulkDelete} isLoading={isDeleting}>
              Delete ({selectedIds.length})
            </Button>
          )}
        </div>
      </div>

      {/* Data Table View */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : employees.length === 0 ? (
        <EmptyState
          title="No Employees Found"
          description="No employee records match the current filter or search parameters."
          actionLabel="Create Employee"
          onAction={() => navigate('/employees/create')}
        />
      ) : (
        <>
          <EmployeeTable
            employees={employees}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onView={(id) => navigate(`/employees/${id}`)}
            onEdit={(id) => navigate(`/employees/${id}/edit`)}
            onDelete={(id) => setDeleteTargetId(id)}
          />

          {/* Pagination Bar */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              Page {page} of {totalPages}
            </span>
            <div className="flex space-x-2">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Confirmation Dialog for Delete */}
      <ConfirmDialog
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmSingleDelete}
        title="Delete Employee Record"
        message="Are you sure you want to remove this employee record from MySQL? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
};
