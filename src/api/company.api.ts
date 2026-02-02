import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

export interface CompanyConfig {
  id: number;
  name: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
    radius: number; // in meters
  };
  workingHours?: {
    start: string; // HH:mm format
    end: string; // HH:mm format
  };
  timezone?: string;
  faceVerificationEnabled?: boolean;
  locationVerificationEnabled?: boolean;
}

export const companyApi = {
  getConfig: async (): Promise<CompanyConfig | null> => {
    try {
      const response = await client.get('/company/config');
      return response.data;
    } catch (error: any) {
      console.error('Failed to fetch company config:', error);
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการตั้งค่าบริษัทได้');
      return null;
    }
  },

  updateConfig: async (config: Partial<CompanyConfig>): Promise<{ success: boolean; data?: CompanyConfig; message?: string }> => {
    try {
      const response = await client.put('/company/config', config);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Failed to update company config:', error);
      const errorResult = handleApiError(error, 'ไม่สามารถอัปเดตการตั้งค่าบริษัทได้');
      return { success: false, message: errorResult.message };
    }
  },
};

