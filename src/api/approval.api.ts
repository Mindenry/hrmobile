import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export interface ApprovalItem {
  id: string;
  type: 'Leave' | 'OT' | 'Makeup' | 'ClockOut';
  typeTh: string;
  applicationType: string;
  employeeId: string;
  employeeName: string;
  department: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  startSession?: string;
  endSession?: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  leaveType?: string;
}

export const approvalApi = {
  getApprovals: async (): Promise<ApprovalItem[]> => {
    try {
      const response = await client.get('/approvals');
      return response.data;
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการอนุมัติได้');
      return [];
    }
  },

  getPendingApprovals: async (): Promise<ApprovalItem[]> => {
    try {
      const response = await client.get('/approvals?status=Pending');
      // If backend doesn't support filter, we filter manually
      if (Array.isArray(response.data)) {
        return response.data.filter((a: any) => a.status === 'Pending');
      }
      return response.data;
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการอนุมัติที่รออยู่ได้');
      return [];
    }
  },

  approve: async (id: string): Promise<{ success: boolean; data?: ApprovalItem; message?: string }> => {
    try {
      const response = await client.put(`/approvals/${id}/approve`);
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถอนุมัติได้');
      return { success: false, message: errorResult.message };
    }
  },

  reject: async (id: string, reason?: string): Promise<{ success: boolean; data?: ApprovalItem; message?: string }> => {
    try {
      const response = await client.put(`/approvals/${id}/reject`, { reason });
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถปฏิเสธได้');
      return { success: false, message: errorResult.message };
    }
  },
};
