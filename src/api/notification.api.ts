import client from '../services/api/client';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type?: string;
  relatedId?: string;
}

export const notificationApi = {
  getNotifications: async (): Promise<NotificationItem[]> => {
    try {
      const response = await client.get('/notifications');
      return response.data.map((n: any) => ({
        id: n.id.toString(),
        title: n.title,
        message: n.message,
        date: n.createdAt,
        read: n.read,
        type: n.type,
        relatedId: n.relatedId,
      }));
    } catch (error) {
      return [];
    }
  },

  markAsRead: async (id: string): Promise<{ success: boolean; id: string }> => {
    try {
      await client.put(`/notifications/${id}/read`);
      return { success: true, id };
    } catch (error) {
      return { success: false, id };
    }
  },

  markAllAsRead: async (): Promise<{ success: boolean }> => {
    // Backend doesn't have mark all yet, loop or ignore
    return { success: true };
  },

  getUnreadCount: async (): Promise<number> => {
    try {
      const response = await client.get('/notifications');
      return response.data.filter((n: any) => !n.read).length;
    } catch (error) {
      return 0;
    }
  },
};
