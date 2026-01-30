import { LeaveType, LeaveRequest } from '../store/slices/leaveSlice';

export const leaveApi = {
  getBalances: async () => {
    return new Promise<LeaveType[]>((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', name: 'Sick Leave', quota: 30, used: 2, remaining: 28, color: '#E54547' },
          { id: '2', name: 'Personal Leave', quota: 6, used: 1, remaining: 5, color: '#BA5925' },
          { id: '3', name: 'Vacation', quota: 12, used: 0, remaining: 12, color: '#59E54D' },
        ]);
      }, 1000);
    });
  },
  getHistory: async () => {
    return new Promise<LeaveRequest[]>((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', type: 'Sick Leave', startDate: '2026-02-10', endDate: '2026-02-10', status: 'Approved', reason: 'Flu' },
          { id: '2', type: 'Personal Leave', startDate: '2026-01-20', endDate: '2026-01-21', status: 'Rejected', reason: 'Family trip' },
        ]);
      }, 1000);
    });
  },
  submitRequest: async (data: any) => {
    return new Promise<{ success: boolean; data: LeaveRequest }>((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: Math.random().toString(),
            type: data.type,
            startDate: data.startDate,
            endDate: data.endDate,
            status: 'Pending',
            reason: data.reason,
          },
        });
      }, 1500);
    });
  },
};
