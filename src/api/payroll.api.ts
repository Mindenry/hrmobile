import client from '../services/api/client';

export interface PayrollItem {
    id: string;
    period: string;
    year: number;
    month: number;
    fileName: string;
    fileUrl: string;
    generatedAt: string;
}

export const payrollApi = {
    getMyPayroll: async (): Promise<PayrollItem[]> => {
        try {
            const response = await client.get('/payroll/my');
            return response.data;
        } catch (error) {
            return [];
        }
    }
};
