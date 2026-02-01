import client from '../services/api/client';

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
    } catch (error) {
      console.error('Failed to fetch company config:', error);
      return null;
    }
  },

  updateConfig: async (config: Partial<CompanyConfig>): Promise<{ success: boolean; data?: CompanyConfig }> => {
    try {
      const response = await client.put('/company/config', config);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Failed to update company config:', error);
      return { success: false };
    }
  },
};

