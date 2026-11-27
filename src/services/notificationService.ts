import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { notificationApi } from '../api/notification.api';

// Only import expo-notifications on native platforms
let Notifications: any = null;
let notificationsAvailable = false;

// Expo Go ตัด remote push ออกตั้งแต่ SDK 53 — require จะพ่น error สีแดงทับหน้าจอแอป
const isExpoGo = Constants.executionEnvironment === 'storeClient';

if (Platform.OS !== 'web' && !isExpoGo) {
  try {
    Notifications = require('expo-notifications');
    notificationsAvailable = true;
    // Configure notification handler
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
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

    try {
      // Check current permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // If not granted, request
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      // Configure Android channel
      if (Platform.OS === 'android' && finalStatus === 'granted') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'การแจ้งเตือน',
          description: 'การแจ้งเตือนจากระบบ HR',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF6B35',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        });
      }

      return finalStatus === 'granted';
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  },

  // Schedule a local notification
  scheduleNotification: async (title: string, body: string, data?: any) => {
    if (Platform.OS === 'web' || !Notifications || !notificationsAvailable) {
      // On web or when notifications unavailable, just log the notification
      console.log('Notification:', title, body);
      return;
    }

    // Check permissions first
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Notification permissions not granted');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          vibrate: [0, 250, 250, 250],
        },
        trigger: null, // Show immediately
      });
      console.log('Notification scheduled:', title);
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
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

