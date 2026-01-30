import { ApprovalItem } from '../store/slices/approvalSlice';

export const approvalApi = {
  getPendingApprovals: async () => {
    return new Promise<ApprovalItem[]>((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', employeeName: 'Sarah Connor', type: 'Sick Leave', startDate: '2026-03-20', endDate: '2026-03-21', reason: 'Flu symptoms', status: 'Pending' },
          { id: '2', employeeName: 'John Doe', type: 'Vacation', startDate: '2026-04-10', endDate: '2026-04-15', reason: 'Family trip', status: 'Pending' },
          { id: '3', employeeName: 'Kyle Reese', type: 'Personal Leave', startDate: '2026-03-25', endDate: '2026-03-25', reason: 'Personal errands', status: 'Pending' }
        ]);
      }, 1000);
    });
  },

  actionRequest: async (id: string, action: 'Approved' | 'Rejected') => {
    return new Promise<{ success: boolean; id: string; status: string }>((resolve) => {
      setTimeout(() => {
        resolve({ success: true, id, status: action });
      }, 1000);
    });
  }
};
