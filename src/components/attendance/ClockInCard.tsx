import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Modal, ActivityIndicator } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { useLocation } from '../../hooks/useLocation';
import { Ionicons } from '@expo/vector-icons';
import { fetchTodayAttendance } from '../../store/slices/attendanceSlice';
import { useLanguage } from '../../utils/i18n';
import { formatDateByLocale } from '../../utils/date';
import { haptics } from '../../utils/haptics';

export const ClockInCard = () => {
  const { t, locale } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const dispatch = useAppDispatch();

  const currentDate = formatDateByLocale(locale);
  const { isClockedIn, clockInTime, clockOutTime, location: savedLocation, isLoading } = useAppSelector(
    (state) => state.attendance,
  );
  const { address, loadingAddress } = useLocation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [displayTime, setDisplayTime] = useState(dayjs().format('HH:mm'));

  const hasClockedOut = Boolean(clockOutTime);
  const canClockIn = !isClockedIn && !hasClockedOut;

  useEffect(() => {
    const timer = setInterval(() => setDisplayTime(dayjs().format('HH:mm')), 1000);
    return () => clearInterval(timer);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      // @ts-ignore
      dispatch(fetchTodayAttendance());
      const interval = setInterval(() => {
        // @ts-ignore
        dispatch(fetchTodayAttendance());
      }, 30000);
      return () => clearInterval(interval);
    }, [dispatch]),
  );

  const handleClockPress = () => {
    haptics.tap();
    if (isClockedIn) {
      setShowConfirmModal(true);
      return;
    }
    if (canClockIn) {
      // @ts-ignore
      navigation.navigate('FaceScan', { mode: 'CLOCK_IN' });
    }
  };

  const handleConfirmClockOut = () => {
    setShowConfirmModal(false);
    // @ts-ignore
    navigation.navigate('FaceScan', { mode: 'CLOCK_OUT' });
  };

  const displayAddress =
    savedLocation?.address || address || (loadingAddress ? t('gettingLocation') : t('locationUnavailable'));

  const status = hasClockedOut ? 'ลงเวลาครบแล้ว' : isClockedIn ? 'กำลังทำงาน' : 'ยังไม่ลงเวลา';
  const statusColor = hasClockedOut
    ? theme.colors.custom.status.success
    : isClockedIn
      ? theme.colors.primary
      : theme.colors.custom.status.warning;

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.eyebrow}>วันนี้</Text>
            <Text style={styles.clock}>{displayTime}</Text>
            <Text style={styles.date}>{currentDate}</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>

        <View style={styles.timesRow}>
          <View style={styles.timeCol}>
            <Text style={styles.timeLabel}>{t('clockIn')}</Text>
            <Text style={styles.timeValue}>{clockInTime ? dayjs(clockInTime).format('HH:mm') : '--:--'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.timeCol}>
            <Text style={styles.timeLabel}>{t('clockOut')}</Text>
            <Text style={styles.timeValue}>{clockOutTime ? dayjs(clockOutTime).format('HH:mm') : '--:--'}</Text>
          </View>
          {isLoading && <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />}
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color="rgba(255,255,255,0.55)" />
          <Text style={styles.locationText} numberOfLines={1}>
            {displayAddress}
          </Text>
        </View>

        {(canClockIn || isClockedIn) && (
          <Pressable
            onPress={handleClockPress}
            style={({ pressed }) => [
              styles.actionButton,
              isClockedIn && styles.actionButtonOutline,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isClockedIn ? t('clockOut') : t('clockIn')}
          >
            <Ionicons
              name={isClockedIn ? 'log-out-outline' : 'finger-print-outline'}
              size={20}
              color={isClockedIn ? '#FFFFFF' : '#FFFFFF'}
            />
            <Text style={styles.actionText}>{isClockedIn ? t('clockOut') : t('clockIn')}</Text>
          </Pressable>
        )}

        {hasClockedOut && !isClockedIn && (
          <View style={styles.completed}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.custom.status.success} />
            <Text style={styles.completedText}>{t('alreadyClockedOut')}</Text>
          </View>
        )}
      </View>

      <Modal visible={showConfirmModal} transparent animationType="fade" onRequestClose={() => setShowConfirmModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Ionicons name="time-outline" size={26} color={theme.colors.primary} />
            </View>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {t('clockOutConfirmTitle')}
            </Text>
            <Text variant="bodyMedium" style={styles.modalMessage}>
              {t('clockOutConfirmMsg')}
            </Text>

            <View style={styles.modalButtons}>
              <Pressable style={styles.cancelButton} onPress={() => setShowConfirmModal(false)}>
                <Text variant="labelLarge" style={styles.cancelText}>
                  {t('cancel')}
                </Text>
              </Pressable>
              <Pressable style={styles.confirmButton} onPress={handleConfirmClockOut}>
                <Text variant="labelLarge" style={styles.confirmText}>
                  {t('confirm')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: theme.colors.custom.secondary[300],
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    letterSpacing: 0.4,
  },
  clock: {
    color: '#FFFFFF',
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  date: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 11.5,
    fontWeight: '600',
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  timeCol: {
    flex: 1,
  },
  timeLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11.5,
  },
  timeValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginHorizontal: 16,
  },
  loader: {
    marginLeft: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  locationText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    flex: 1,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    marginTop: 16,
  },
  actionButtonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  completed: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    marginTop: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(18,169,133,0.12)',
  },
  completedText: {
    color: theme.colors.custom.status.success,
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11,15,26,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: theme.colors.custom.surface,
    borderRadius: 20,
    padding: 22,
  },
  modalIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.custom.primary.lighter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: theme.colors.custom.neutral[800],
    fontSize: 18,
    fontWeight: '700',
  },
  modalMessage: {
    color: theme.colors.custom.neutral[600],
    marginTop: 6,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: theme.colors.custom.neutral[700],
  },
  confirmButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: '#FFFFFF',
  },
});
