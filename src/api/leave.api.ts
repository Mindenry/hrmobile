import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export interface LeaveType {
  id: string;
  name: string;
  nameTh?: string;
  quota: number;
  used: number;
  remaining: number;
  color: string;
  icon?: string;
}

export interface LeaveRequest {
  id: string;
  type: string;
  typeTh?: string;
  startDate: string;
  endDate: string;
  days?: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  reason: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export const leaveApi = {
  getBalances: async (): Promise<LeaveType[]> => {
    try {
      const response = await client.get('/leaves/balances');
      return response.data.map((item: any) => ({
        id: item.id,
        name: item.name,
        nameTh: item.nameTh,
        quota: item.quota || 0,
        used: item.used || 0,
        remaining: item.remaining || 0,
        color: item.color || '#9E9E9E',
      }));
    } catch (error: any) {
      console.error('Get balances error:', error);
      handleApiError(error, 'ไม่สามารถดึงข้อมูลสิทธิ์การลาของคุณได้');
      return [];
    }
  },

  getHistory: async (): Promise<LeaveRequest[]> => {
    try {
      const response = await client.get('/leaves/my');
      return response.data.map((h: any) => ({
        id: h.id.toString(),
        type: h.type,
        typeTh: h.typeTh,
        startDate: h.startDate,
        endDate: h.endDate,
        days: h.days,
        status: h.status.charAt(0) + h.status.slice(1).toLowerCase(), // PENDING -> Pending
        reason: h.reason,
        submittedAt: h.createdAt,
      }));
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงประวัติการลาของคุณได้');
      return [];
    }
  },

  submitRequest: async (data: {
    type: string;
    typeTh?: string;
    startDate: string;
    endDate: string;
    days?: number;
    reason: string;
  }): Promise<{ success: boolean; data?: LeaveRequest; message?: string }> => {
    try {
      const response = await client.post('/leaves', data);
      const newRequest = response.data;
      return {
        success: true,
        data: {
          id: newRequest.id.toString(),
          type: newRequest.type,
          typeTh: newRequest.typeTh,
          startDate: newRequest.startDate,
          endDate: newRequest.endDate,
          days: newRequest.days,
          status: 'Pending',
          reason: newRequest.reason,
          submittedAt: newRequest.createdAt,
        },
      };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถส่งคำขอลาได้');
      return { success: false, message: errorResult.message };
    }
  },

  cancelRequest: async (id: string): Promise<{ success: boolean; message?: string }> => {
    try {
      await client.put(`/leaves/${id}/cancel`);
      return { success: true };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถยกเลิกคำขอลาได้');
      return { success: false, message: errorResult.message };
    }
  },
};
