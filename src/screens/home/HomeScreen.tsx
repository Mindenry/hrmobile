import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchUser } from '../../store/slices/authSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { theme } from '../../utils/theme';
import { HomeHeader } from '../../components/home/HomeHeader';
import { ClockInCard } from '../../components/attendance/ClockInCard';
import { ServiceMenu } from '../../components/home/ServiceMenu';
import { SectionTitle } from '../../components/common/SectionTitle';
import { FadeIn } from '../../components/common/FadeIn';
// import { AppointmentWidget } from '../../components/home/AppointmentWidget';
import { NewsWidget } from '../../components/home/NewsWidget';
import { notificationService } from '../../services/notificationService';
import { offlineClockQueue } from '../../services/offlineQueue';

export const HomeScreen = () => {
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

  // ขอสิทธิ์แจ้งเตือนครั้งเดียวตอนเปิดหน้าแรก
  useEffect(() => {
    if (user?.id) {
      notificationService.requestPermissions();
    }
  }, [user?.id]);

  // โหลดข้อมูลผู้ใช้และแจ้งเตือน ขณะอยู่หน้าแรก
  // ใช้รอบเดียวทุก 30 วินาที ไม่ซ้ำซ้อนกับรอบอื่น เพื่อลดจำนวน request และ log ตอนเน็ตหลุด
  useFocusEffect(
    React.useCallback(() => {
      if (!user?.id) return;

      let active = true;

      const refreshData = async () => {
        await dispatch(fetchUser());

        const result = await dispatch(fetchNotifications());
        if (!active) return;

        const latest = (result as any).payload;
        if (!Array.isArray(latest)) return;

        const now = new Date();
        const unread = latest.filter((n: any) => !n.read);
        const fresh = lastCheckedTime.current
          ? unread.filter((n: any) => new Date(n.date) > lastCheckedTime.current!)
          : unread.slice(0, 5);

        for (const notif of fresh) {
          await notificationService.scheduleNotification(notif.title, notif.message, {
            type: notif.type,
            relatedId: notif.relatedId,
            notificationId: notif.id,
          });
        }

        lastCheckedTime.current = now;
      };

      refreshData();
      const interval = setInterval(refreshData, 30000);

      return () => {
        active = false;
        clearInterval(interval);
      };
    }, [dispatch, user?.id])
  );

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={true}
        alwaysBounceVertical={false}
        nestedScrollEnabled={true}
      >
        <FadeIn>
          <HomeHeader />
        </FadeIn>
        <View style={styles.content}>
          {pendingSync > 0 && (
            <View style={styles.syncBanner}>
              <Text style={styles.syncText}>
                มี {pendingSync} รายการลงเวลารอส่ง ระบบจะส่งให้อัตโนมัติเมื่อออนไลน์
              </Text>
            </View>
          )}
          <FadeIn delay={60}>
            <ClockInCard />
          </FadeIn>
          <FadeIn delay={110}>
            <SectionTitle title="ทางลัด" />
            <ServiceMenu />
          </FadeIn>
          <View style={styles.sectionGap} />
          <FadeIn delay={160}>
            <SectionTitle title="ข่าวสารบริษัท" />
            <NewsWidget />
          </FadeIn>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.custom.canvas,
  },
  syncBanner: {
    backgroundColor: theme.colors.custom.primary.lighter,
    borderColor: theme.colors.custom.primary.light,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    marginTop: 8,
  },
  syncText: {
    fontFamily: 'Sarabun-Regular',
    fontSize: 12.5,
    color: theme.colors.custom.primary.pressed,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  content: {
    paddingHorizontal: 20,
  },
  sectionGap: {
    height: 26,
  },
});
