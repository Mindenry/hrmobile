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
};
