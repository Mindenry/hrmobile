import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchUser } from '../../store/slices/authSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { theme } from '../../utils/theme';
import { HomeHeader } from '../../components/home/HomeHeader';
import { ClockInCard } from '../../components/attendance/ClockInCard';
import { ServiceMenu } from '../../components/home/ServiceMenu';
import { AppointmentWidget } from '../../components/home/AppointmentWidget';
import { NewsWidget } from '../../components/home/NewsWidget';
import { notificationService } from '../../services/notificationService';

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { items: notifications } = useAppSelector(state => state.notification);
  const lastCheckedTime = useRef<Date | null>(null);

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

  // Auto-refresh data periodically (every 60 seconds)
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

    // Refresh every 60 seconds
    const interval = setInterval(refreshData, 60000);

    return () => clearInterval(interval);
  }, [user?.id, dispatch]);

  // Check for new notifications and show local notifications
  useEffect(() => {
    if (!user?.id) return;

    const checkNotifications = async () => {
      try {
        const currentTime = new Date();
        const unreadNotifications = notifications.filter(n => !n.read);
        const newUnread = lastCheckedTime.current 
          ? unreadNotifications.filter(n => new Date(n.date) > lastCheckedTime.current!)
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

    // Check every 30 seconds
    const interval = setInterval(checkNotifications, 30000);

    return () => clearInterval(interval);
  }, [user?.id, notifications]);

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
          <ClockInCard />
          <ServiceMenu />
          <AppointmentWidget />
          <NewsWidget />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  content: {
    paddingHorizontal: 24,
  },
});
