import { Platform } from 'react-native';
import { notificationApi } from '../api/notification.api';

// Only import expo-notifications on native platforms
let Notifications: any = null;
let notificationsAvailable = false;

if (Platform.OS !== 'web') {
  try {
    Notifications = require('expo-notifications');
    notificationsAvailable = true;
    // Configure notification handler
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
    } catch (handlerError) {
      // Handler might fail in Expo Go, that's okay
      console.warn('Could not set notification handler:', handlerError);
    }
  } catch (error) {
    console.warn('expo-notifications not available:', error);
    notificationsAvailable = false;
  }
}

export const notificationService = {
  // Request permissions
  requestPermissions: async () => {
    if (Platform.OS === 'web' || !Notifications || !notificationsAvailable) {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  },

  // Schedule a local notification
  scheduleNotification: async (title: string, body: string, data?: any) => {
    if (Platform.OS === 'web' || !Notifications || !notificationsAvailable) {
      // On web or when notifications unavailable, just log the notification
      console.log('Notification:', title, body);
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: true,
      },
      trigger: null, // Show immediately
    });
  },

  // Check for new notifications and show local notifications
  checkAndNotify: async (lastCheckedTime?: Date) => {
    try {
      const notifications = await notificationApi.getNotifications();
      const unreadNotifications = notifications.filter(n => !n.read);

      // If we have a last checked time, only show new notifications
      if (lastCheckedTime) {
        const newNotifications = unreadNotifications.filter(n => 
          new Date(n.date) > lastCheckedTime
        );
        
        for (const notif of newNotifications) {
          await notificationService.scheduleNotification(
            notif.title,
            notif.message,
            { 
              type: notif.type,
              relatedId: notif.relatedId,
              notificationId: notif.id
            }
          );
        }
      } else {
        // First time, show all unread
        for (const notif of unreadNotifications.slice(0, 5)) {
          await notificationService.scheduleNotification(
            notif.title,
            notif.message,
            { 
              type: notif.type,
              relatedId: notif.relatedId,
              notificationId: notif.id
            }
          );
        }
      }

      return notifications;
    } catch (error) {
      console.error('Error checking notifications:', error);
      return [];
    }
  },

  // Get notification response handler
  addNotificationReceivedListener: (listener: (notification: any) => void) => {
    if (Platform.OS === 'web' || !Notifications || !notificationsAvailable) {
      return { remove: () => {} };
    }
    try {
      return Notifications.addNotificationReceivedListener(listener);
    } catch (error) {
      console.warn('Could not add notification listener:', error);
      return { remove: () => {} };
    }
  },

  // Get notification response handler (when user taps notification)
  addNotificationResponseReceivedListener: (
    listener: (response: any) => void
  ) => {
    if (Platform.OS === 'web' || !Notifications || !notificationsAvailable) {
      return { remove: () => {} };
    }
    try {
      return Notifications.addNotificationResponseReceivedListener(listener);
    } catch (error) {
      console.warn('Could not add notification response listener:', error);
      return { remove: () => {} };
    }
  },
};

