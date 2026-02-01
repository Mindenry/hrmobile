import client from '../services/api/client';

export interface Appointment {
  id: number;
  title: string;
  titleTh?: string;
  description?: string;
  location?: string;
  startDate: string;
  endDate: string;
  createdBy: number;
  creator: {
    id: number;
    firstName: string;
    lastName: string;
    firstNameTh?: string;
    lastNameTh?: string;
    email: string;
  };
  participants: Array<{
    id: number;
    userId: number;
    status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
    user: {
      id: number;
      firstName: string;
      lastName: string;
      firstNameTh?: string;
      lastNameTh?: string;
      email: string;
    };
  }>;
  createdAt: string;
  updatedAt: string;
}

export const appointmentApi = {
  getMyAppointments: async (startDate?: string, endDate?: string): Promise<Appointment[]> => {
    try {
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      const response = await client.get('/appointments/my', { params });
      return response.data;
    } catch (error) {
      console.error('Get appointments error:', error);
      return [];
    }
  },

  getAppointmentById: async (id: number): Promise<Appointment | null> => {
    try {
      const response = await client.get(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get appointment by ID error:', error);
      return null;
    }
  },

  createAppointment: async (data: {
    title: string;
    titleTh?: string;
    description?: string;
    location?: string;
    startDate: string;
    endDate: string;
    participantIds?: number[];
  }): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const response = await client.post('/appointments', data);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create appointment',
      };
    }
  },

  updateAppointment: async (id: number, data: {
    title?: string;
    titleTh?: string;
    description?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    participantIds?: number[];
  }): Promise<{ success: boolean; data?: Appointment; message?: string }> => {
    try {
      const response = await client.put(`/appointments/${id}`, data);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update appointment',
      };
    }
  },

  deleteAppointment: async (id: number): Promise<{ success: boolean; message?: string }> => {
    try {
      await client.delete(`/appointments/${id}`);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete appointment',
      };
    }
  },

  updateParticipantStatus: async (id: number, status: 'ACCEPTED' | 'DECLINED'): Promise<{ success: boolean; message?: string }> => {
    try {
      await client.put(`/appointments/${id}/status`, { status });
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update status',
      };
    }
  },
};

