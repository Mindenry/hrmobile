import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchUser } from '../../store/slices/authSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { theme } from '../../utils/theme';
import { HomeHeader } from '../../components/home/HomeHeader';
import { ClockInCard } from '../../components/attendance/ClockInCard';
import { ServiceMenu } from '../../components/home/ServiceMenu';
// import { AppointmentWidget } from '../../components/home/AppointmentWidget';
import { NewsWidget } from '../../components/home/NewsWidget';
import { notificationService } from '../../services/notificationService';
import { offlineClockQueue } from '../../services/offlineQueue';

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { items: notifications } = useAppSelector(state => state.notification);
  const lastCheckedTime = useRef<Date | null>(null);
  const [pendingSync, setPendingSync] = useState(0);

  // แสดงจำนวนรายการที่รอส่ง (เช็คอินตอนเน็ตขาด)
  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      const refresh = async () => {
        await offlineClockQueue.replay().catch(() => undefined);
        const count = await offlineClockQueue.count();
        if (active) setPendingSync(count);
      };
      refresh();
      const timer = setInterval(refresh, 20000);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [])
  );

  // Refresh user data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      if (user?.id) {
        dispatch(fetchUser());
        // @ts-ignore
        dispatch(fetchNotifications());
      }
    }, [dispatch, user?.id])
  );

  // Auto-refresh data periodically (every 30 seconds for notifications)
  useEffect(() => {
    if (!user?.id) return;

    const refreshData = async () => {
      try {
        // @ts-ignore
        await dispatch(fetchUser());
        // @ts-ignore
        await dispatch(fetchNotifications());
      } catch (error) {
        console.error('Error refreshing data:', error);
      }
    };

    // Refresh immediately
    refreshData();

    // Refresh every 30 seconds for real-time notifications
    const interval = setInterval(refreshData, 30000);

    return () => clearInterval(interval);
  }, [user?.id, dispatch]);

  // Check for new notifications and show local notifications
  useEffect(() => {
    if (!user?.id) return;

    // Request notification permissions on mount
    notificationService.requestPermissions();

    const checkNotifications = async () => {
      try {
        // First, fetch latest notifications from server
        // @ts-ignore
        const result = await dispatch(fetchNotifications());

        // Get the latest notifications from the result
        const latestNotifications = result.payload as any[];
        if (!latestNotifications) return;

        const currentTime = new Date();
        const unreadNotifications = latestNotifications.filter((n: any) => !n.read);

        // Find new notifications since last check
        const newUnread = lastCheckedTime.current
          ? unreadNotifications.filter((n: any) => {
            const notificationDate = new Date(n.date);
            return notificationDate > lastCheckedTime.current!;
          })
          : unreadNotifications.slice(0, 5);

        // Show local notifications for new unread items
        for (const notif of newUnread) {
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

        lastCheckedTime.current = currentTime;
      } catch (error) {
        console.error('Error checking notifications:', error);
      }
    };

    // Check immediately
    checkNotifications();

    // Check every 15 seconds for more real-time experience
    const interval = setInterval(checkNotifications, 15000);

    return () => clearInterval(interval);
  }, [user?.id, dispatch]);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={true}
        alwaysBounceVertical={false}
        nestedScrollEnabled={true}
      >
        <HomeHeader insetsTop={insets.top} />
        <View style={styles.content}>
          {pendingSync > 0 && (
            <View style={styles.syncBanner}>
              <Text style={styles.syncText}>
                มี {pendingSync} รายการลงเวลารอส่ง — ระบบจะส่งให้อัตโนมัติเมื่อออนไลน์
              </Text>
            </View>
          )}
          <ClockInCard />
          <ServiceMenu />
          {/* <AppointmentWidget /> */}
          <NewsWidget />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  syncBanner: {
    backgroundColor: '#FFF4E5',
    borderColor: '#F5C48B',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  syncText: {
    fontFamily: 'Sarabun-Regular',
    fontSize: 12,
    color: '#8A5A00',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  content: {
    paddingHorizontal: 24,
  },
});
