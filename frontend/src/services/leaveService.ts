import api from './api';
import { Leave, LeaveStatus } from '@/types';

export const leaveService = {
  async getLeaves(): Promise<Leave[]> {
    const response = await api.get<Leave[]>('/leaves');
    return response.data;
  },

  async applyLeave(data: Partial<Leave>): Promise<Leave> {
    const response = await api.post<Leave>('/leaves', data);
    return response.data;
  },

  async updateLeaveStatus(id: number, status: LeaveStatus, rejectionReason?: string): Promise<Leave> {
    const response = await api.put<Leave>(`/leaves/${id}/status`, {
      status,
      rejection_reason: rejectionReason,
    });
    return response.data;
  },
};
