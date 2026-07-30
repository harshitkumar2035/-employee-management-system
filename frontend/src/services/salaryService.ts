import api from './api';
import { Salary } from '@/types';

export const salaryService = {
  async getSalaries(): Promise<Salary[]> {
    const response = await api.get<Salary[]>('/salaries');
    return response.data;
  },

  async generateSalary(data: Partial<Salary>): Promise<Salary> {
    const response = await api.post<Salary>('/salaries', data);
    return response.data;
  },

  async updatePaymentStatus(id: number, paymentStatus: string, paymentDate?: string): Promise<Salary> {
    const response = await api.put<Salary>(`/salaries/${id}/status`, {
      payment_status: paymentStatus,
      payment_date: paymentDate,
    });
    return response.data;
  },
};
