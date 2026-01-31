import client from '../services/api/client';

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
    // Backend doesn't have balances endpoint yet, retain mock or empty
    // For now, return static data to avoid breaking UI
    return [
      { id: 'sick', name: 'Sick Leave', nameTh: 'ลาป่วย', quota: 30, used: 2, remaining: 28, color: '#FFB74D', icon: 'medkit-outline' },
      { id: 'business', name: 'Business Leave', nameTh: 'ลากิจ', quota: 7, used: 1, remaining: 6, color: '#4FC3F7', icon: 'briefcase-outline' },
      { id: 'vacation', name: 'Annual Leave', nameTh: 'ลาพักร้อน', quota: 10, used: 5, remaining: 5, color: '#81C784', icon: 'airplane-outline' },
    ];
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
    } catch (error) {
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
      return { success: false, message: error.response?.data?.message || 'Failed' };
    }
  },

  cancelRequest: async (id: string): Promise<{ success: boolean }> => {
    try {
      await client.put(`/leaves/${id}/cancel`);
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },
};
