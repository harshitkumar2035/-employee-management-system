import api from './api';
import { AuditLog, Notification } from '@/types';

export const logService = {
  async getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
    const response = await api.get<AuditLog[]>('/logs/audit', { params: { limit } });
    return response.data;
  },

  async getNotifications(): Promise<Notification[]> {
    const response = await api.get<Notification[]>('/logs/notifications');
    return response.data;
  },
};
