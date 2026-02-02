import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';
import { API_URL } from '../config';

export interface PayrollItem {
    id: number;
    userId: number;
    period: string;
    year: number;
    month: number;
    fileName: string;
    fileUrl: string;
    documentType: 'PAYSLIP' | 'TAX' | 'BONUS';
    generatedAt: string;
    createdAt: string;
}

export const payrollApi = {
    getMyPayroll: async (): Promise<PayrollItem[]> => {
        try {
            const response = await client.get('/payroll/my');
            return response.data.map((item: any) => ({
                id: item.id,
                userId: item.userId,
                period: item.period,
                year: item.year,
                month: item.month,
                fileName: item.fileName,
                fileUrl: item.fileUrl.startsWith('http') ? item.fileUrl : `${API_URL.replace('/api', '')}${item.fileUrl}`,
                documentType: item.documentType || 'PAYSLIP',
                generatedAt: item.generatedAt,
                createdAt: item.createdAt
            }));
        } catch (error: any) {
            handleApiError(error, 'ไม่สามารถดึงข้อมูลเงินเดือนได้');
            return [];
        }
    },
    
    downloadPayslip: async (id: number): Promise<string> => {
        try {
            // For React Native, we can't use blob URLs directly
            // Instead, we'll return the authenticated URL
            // The client interceptor will add the token automatically when making requests
            // But for Linking.openURL, we need to pass token in a way that works
            // The best approach is to use the API endpoint directly with token in header
            // But Linking can't add headers, so we'll use a different approach
            
            // Return the API URL - the backend should accept token from cookie or we need to handle differently
            // For now, return URL and let handleViewPDF handle the token via API call first
            const baseUrl = API_URL.replace('/api', '');
            return `${baseUrl}/api/payroll/${id}/download`;
        } catch (error: any) {
            handleApiError(error, 'ไม่สามารถดาวน์โหลดสลิปเงินเดือนได้');
            throw error;
        }
    }
};

// Helper to get token from store
const getToken = async (): Promise<string | null> => {
    // This would need to be implemented based on your store structure
    // For now, return null and let the interceptor handle it
    return null;
};
