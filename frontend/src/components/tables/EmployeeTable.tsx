import React from 'react';
import { Eye, Edit, Trash2, User as UserIcon } from 'lucide-react';
import { Employee } from '@/types';
import { Badge } from '@/components/common/Badge';

interface EmployeeTableProps {
  employees: Employee[];
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onView,
  onEdit,
  onDelete,
}) => {
  const isAllSelected = employees.length > 0 && employees.every((e) => selectedIds.includes(e.id));

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur-md">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider border-b border-slate-800">
          <tr>
            <th className="py-3.5 px-4 w-10">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={onToggleSelectAll}
                className="rounded bg-slate-900 border-slate-700 text-blue-500 cursor-pointer"
              />
            </th>
            <th className="py-3.5 px-4">Code</th>
            <th className="py-3.5 px-4">Employee</th>
            <th className="py-3.5 px-4">Department</th>
            <th className="py-3.5 px-4">Designation</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {employees.map((emp) => {
            const isSelected = selectedIds.includes(emp.id);
            return (
              <tr key={emp.id} className={`hover:bg-slate-800/40 transition ${isSelected ? 'bg-blue-600/10' : ''}`}>
                <td className="py-3.5 px-4">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(emp.id)}
                    className="rounded bg-slate-900 border-slate-700 text-blue-500 cursor-pointer"
                  />
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-400 font-semibold">{emp.employee_code}</td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                      {emp.avatar_url ? (
                        <img src={emp.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">{emp.full_name}</div>
                      <div className="text-[11px] text-slate-400">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-slate-300">{emp.department_name || 'N/A'}</td>
                <td className="py-3.5 px-4 text-slate-400">{emp.designation}</td>
                <td className="py-3.5 px-4">
                  <Badge variant={emp.status === 'Active' ? 'success' : 'danger'}>{emp.status}</Badge>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => onView(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition"
                      title="Edit Employee"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                      title="Delete Employee"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
