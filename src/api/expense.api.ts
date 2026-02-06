import client from '../services/api/client';

export interface Expense {
  id: number;
  amount: number;
  date: string;
  category: string;
  description?: string;
  receiptUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';
  rejectionReason?: string;
  userId: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;    
    employeeId: string;
    department?: string;
  };
}

export const expenseApi = {
  getMyExpenses: async () => {
    const response = await client.get<Expense[]>('/expenses');
    return response.data;
  },

  getAllPending: async () => {
    const response = await client.get<Expense[]>('/expenses?status=PENDING');
    return response.data;
  },

  create: async (formData: FormData) => {
    const response = await client.post('/expenses', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateStatus: async (id: number | string, status: string, rejectionReason?: string) => {
    const response = await client.patch(`/expenses/${id}/status`, {
      status,
      rejectionReason,
    });
    return response.data;
  },

  getStats: async () => {
      const response = await client.get('/expenses/stats');
      return response.data;
  },

  scanReceipt: async (formData: FormData) => {
    const response = await client.post('/ocr/scan-receipt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};
