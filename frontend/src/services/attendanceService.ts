import api from './api';
import { Attendance } from '@/types';

export const attendanceService = {
  async getAttendance(targetDate?: string): Promise<Attendance[]> {
    const response = await api.get<Attendance[]>('/attendance', {
      params: { target_date: targetDate },
    });
    return response.data;
  },

  async markAttendance(data: Partial<Attendance>): Promise<Attendance> {
    const response = await api.post<Attendance>('/attendance', data);
    return response.data;
  },
};
