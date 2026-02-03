import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export interface OTRequest {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    hours: number;
    type: string;
    typeTh: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    submittedAt: string;
}

export const otApi = {
    getOTHistory: async (): Promise<OTRequest[]> => {
        try {
            const response = await client.get('/ot/my');
            return response.data.map((ot: any) => ({
                id: ot.id.toString(),
                date: ot.date,
                startTime: ot.startTime,
                endTime: ot.endTime,
                hours: ot.hours,
                type: ot.type,
                typeTh: ot.type === 'Weekday' ? 'วันธรรมดา' : 'วันหยุด', // Simple mapping
                reason: ot.reason,
                status: ot.status.charAt(0) + ot.status.slice(1).toLowerCase(),
                submittedAt: ot.createdAt
            }));
        } catch (error: any) {
            handleApiError(error, 'ไม่สามารถดึงประวัติการทำงานล่วงเวลาได้');
            return [];
        }
    },

    submitOTRequest: async (data: {
        date: string;
        startTime: string;
        endTime: string;
        hours: number;
        type: string;
        typeTh?: string;
        reason: string;
    }): Promise<{ success: boolean; data?: OTRequest; message?: string }> => {
        try {
            const response = await client.post('/ot', data);
            const newRequest = response.data;
            return {
                success: true,
                data: {
                    id: newRequest.id.toString(),
                    date: newRequest.date,
                    startTime: newRequest.startTime,
                    endTime: newRequest.endTime,
                    hours: newRequest.hours,
                    type: newRequest.type,
                    typeTh: data.typeTh || newRequest.type,
                    reason: newRequest.reason,
                    status: 'Pending',
                    submittedAt: newRequest.createdAt,
                },
            };
        } catch (error: any) {
            const errorResult = handleApiError(error, 'ไม่สามารถส่งคำขอทำงานล่วงเวลาได้');
            return { success: false, message: errorResult.message };
        }
    },

    // ===== CEO/Manager Approval Functions =====

    /** Get all OT requests (for approval) */
    getAllPendingOT: async (): Promise<OTRequestWithUser[]> => {
        try {
            const response = await client.get('/ot/all');
            return response.data.map((ot: any) => ({
                id: ot.id.toString(),
                date: ot.date,
                startTime: ot.startTime,
                endTime: ot.endTime,
                hours: ot.hours,
                type: ot.type,
                typeTh: ot.type === 'Weekday' ? 'วันธรรมดา' : 'วันหยุด',
                reason: ot.reason,
                status: ot.status.charAt(0) + ot.status.slice(1).toLowerCase(),
                submittedAt: ot.createdAt,
                employeeName: ot.user ? `${ot.user.firstName} ${ot.user.lastName}` : 'Unknown',
                department: ot.user?.department || '',
            }));
        } catch (error: any) {
            handleApiError(error, 'ไม่สามารถดึงรายการ OT ทั้งหมดได้');
            return [];
        }
    },

    /** Approve an OT request */
    approveOT: async (id: string): Promise<{ success: boolean; message?: string }> => {
        try {
            await client.put(`/ot/${id}/status`, { status: 'APPROVED' });
            return { success: true };
        } catch (error: any) {
            const errorResult = handleApiError(error, 'ไม่สามารถอนุมัติ OT ได้');
            return { success: false, message: errorResult.message };
        }
    },

    /** Reject an OT request */
    rejectOT: async (id: string): Promise<{ success: boolean; message?: string }> => {
        try {
            await client.put(`/ot/${id}/status`, { status: 'REJECTED' });
            return { success: true };
        } catch (error: any) {
            const errorResult = handleApiError(error, 'ไม่สามารถปฏิเสธ OT ได้');
            return { success: false, message: errorResult.message };
        }
    },
};

/** Extended type with user info for approval screen */
export interface OTRequestWithUser extends OTRequest {
    employeeName: string;
    department: string;
}
