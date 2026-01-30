export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export const notificationApi = {
  getNotifications: async () => {
    return new Promise<NotificationItem[]>((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', title: 'Leave Approved', message: 'Your sick leave on Mar 20 has been approved.', date: '2026-03-18T10:00:00', read: false },
          { id: '2', title: 'Payroll Ready', message: 'Your payslip for February is now available.', date: '2026-02-28T10:00:00', read: true },
          { id: '3', title: 'Company Event', message: 'Town Hall meeting tomorrow at 3 PM.', date: '2026-02-25T09:00:00', read: true },
        ]);
      }, 1000);
    });
  },

  markAsRead: async (id: string) => {
    return new Promise<{ success: boolean; id: string }>((resolve) => {
      setTimeout(() => {
        resolve({ success: true, id });
      }, 500);
    });
  },
  
  markAllAsRead: async () => {
    return new Promise<{ success: boolean }>((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 800);
    });
  }
};
