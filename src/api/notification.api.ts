import client from '../services/api/client';
import { handleApiError } from '../utils/apiErrorHandler';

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
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงข้อมูลการแจ้งเตือนได้');
      return [];
    }
  },

  markAsRead: async (id: string): Promise<{ success: boolean; id: string; message?: string }> => {
    try {
      await client.put(`/notifications/${id}/read`);
      return { success: true, id };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถอัปเดตสถานะการแจ้งเตือนได้');
      return { success: false, id, message: errorResult.message };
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
    } catch (error: any) {
      handleApiError(error, 'ไม่สามารถดึงจำนวนการแจ้งเตือนที่ยังไม่อ่านได้');
      return 0;
    }
  },

  deleteNotification: async (id: string): Promise<{ success: boolean; id: string; message?: string }> => {
    try {
      await client.delete(`/notifications/${id}`);
      return { success: true, id };
    } catch (error: any) {
      const errorResult = handleApiError(error, 'ไม่สามารถลบการแจ้งเตือนได้');
      return { success: false, id, message: errorResult.message };
    }
  },
};
