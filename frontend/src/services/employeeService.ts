import api from './api';
import { Employee, PaginatedResponse } from '@/types';

export interface EmployeeFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  department_id?: number;
  status?: string;
  sort_by?: string;
  sort_order?: string;
}

export const employeeService = {
  async getEmployees(params?: EmployeeFilterParams): Promise<PaginatedResponse<Employee>> {
    const response = await api.get<PaginatedResponse<Employee>>('/employees', { params });
    return response.data;
  },

  async getEmployeeById(id: number): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  async createEmployee(data: Partial<Employee>): Promise<Employee> {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },

  async updateEmployee(id: number, data: Partial<Employee>): Promise<Employee> {
    const response = await api.put<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  async deleteEmployee(id: number): Promise<void> {
    await api.delete(`/employees/${id}`);
  },

  async bulkDeleteEmployees(employeeIds: number[]): Promise<{ count: number }> {
    const response = await api.post<{ count: number }>('/employees/bulk-delete', { employee_ids: employeeIds });
    return response.data;
  },

  async uploadAvatar(id: number, file: File): Promise<{ avatar_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ avatar_url: string }>(`/employees/${id}/upload-avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  exportCSV(): void {
    const token = localStorage.getItem('access_token');
    const url = `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/employees/export/csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'employees_export.csv');
    document.body.appendChild(link);
    // Standard trigger
    window.open(`${url}?token=${token}`, '_blank');
  },
};
