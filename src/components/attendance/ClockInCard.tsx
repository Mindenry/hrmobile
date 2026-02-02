import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal } from 'react-native';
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

// ... imports

export const ClockInCard = () => {
  const { t, locale } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const dispatch = useAppDispatch();

  // Format date based on locale
  const formatDate = () => {
    if (locale === 'th') {
      // Thai format: D MMMM พ.ศ. (Buddhist Era)
      const year = dayjs().year() + 543; // Convert to Buddhist Era
      const month = dayjs().format('MMMM');
      const day = dayjs().format('D');
      return `${day} ${month} ${year}`;
    } else {
      return dayjs().format('D MMMM, YYYY');
    }
  };
  const currentDate = formatDate();
  
  const { isClockedIn, clockInTime, clockOutTime, location: savedLocation } = useAppSelector((state) => state.attendance);
  const { location: currentLocation, address, loadingAddress } = useLocation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [displayTime, setDisplayTime] = useState(dayjs().format('HH:mm'));

  // Check if user has already clocked out today
  // If clockOutTime exists, user cannot clock in again today
  const hasClockedOut = !!clockOutTime;
  const canClockIn = !isClockedIn && !hasClockedOut;

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayTime(dayjs().format('HH:mm'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh attendance data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // @ts-ignore
      dispatch(fetchTodayAttendance());
    }, [dispatch])
  );

  // Auto-refresh attendance status every 30 seconds
  useEffect(() => {
    // @ts-ignore
    dispatch(fetchTodayAttendance());
    const interval = setInterval(() => {
      // @ts-ignore
      dispatch(fetchTodayAttendance());
    }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleClockPress = () => {
    if (isClockedIn) {
      // User is clocked in, show confirmation to clock out
      setShowConfirmModal(true);
    } else if (canClockIn) {
      // User can clock in
      // @ts-ignore
      navigation.navigate('FaceScan', { mode: 'CLOCK_IN' });
    }
    // If hasClockedOut is true, do nothing (button should be hidden)
  };

  const handleConfirmClockOut = () => {
    setShowConfirmModal(false);
    // @ts-ignore
    navigation.navigate('FaceScan', { mode: 'CLOCK_OUT' });
  };
  
  // Use saved location from attendance or current GPS location
  const displayAddress = savedLocation?.address || address || (loadingAddress ? t('gettingLocation') : t('locationUnavailable'));

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Left Section */}
        <View style={styles.leftSection}>
          <Text variant="bodyLarge" style={styles.dateText}>
            {currentDate}
          </Text>
          
          <View style={styles.timesRow}>
            <View style={styles.timeColumn}>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                {t('clockIn')}
              </Text>
              <Text variant="displaySmall" style={styles.timeValue}>
                {clockInTime ? dayjs(clockInTime).format('HH:mm') : '--:--'}
              </Text>
            </View>
            
            <View style={styles.timeDivider} />
            
            <View style={styles.timeColumn}>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                {t('clockOut')}
              </Text>
              <Text variant="displaySmall" style={styles.timeValue}>
                {clockOutTime ? dayjs(clockOutTime).format('HH:mm') : '--:--'}
              </Text>
            </View>
          </View>
          
          {/* Location - REAL GPS */}
          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={theme.colors.primary} />
            <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} style={styles.locationText}>
              {displayAddress}
            </Text>
          </View>
        </View>

        {/* Right Section - Clock Button */}
        {/* Only show button if user can clock in or is clocked in (not if already clocked out) */}
        {(canClockIn || isClockedIn) && (
          <TouchableOpacity 
            style={[styles.clockButton, isClockedIn && styles.clockOutButton]} 
            onPress={handleClockPress}
          >
            <Text variant="displayMedium" style={styles.clockTime}>
              {displayTime}
            </Text>
            <Text variant="labelLarge" style={styles.clockLabel}>
              {isClockedIn ? t('clockOut') : t('clockIn')}
            </Text>
          </TouchableOpacity>
        )}
        
        {/* Show message if already clocked out */}
        {hasClockedOut && !isClockedIn && (
          <View style={styles.completedContainer}>
            <Ionicons name="checkmark-circle" size={24} color={theme.colors.custom.status.success} />
            <Text variant="labelMedium" style={styles.completedText}>
              {t('alreadyClockedOut')}
            </Text>
          </View>
        )}
      </View>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Ionicons name="time-outline" size={40} color={theme.colors.primary} />
            </View>
            <Text variant="displaySmall" style={styles.modalTitle}>
              {t('clockOutConfirmTitle')}
            </Text>
            <Text variant="bodyMedium" color={theme.colors.custom.neutral[600]} style={styles.modalMessage}>
              {t('clockOutConfirmMsg')}
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowConfirmModal(false)}
              >
                <Text variant="labelLarge" color={theme.colors.secondary}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmButton}
                onPress={handleConfirmClockOut}
              >
                <Text variant="labelLarge" color="white">{t('confirm')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: -30,
    marginBottom: 16,
  },
  container: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  leftSection: {
    flex: 1,
    paddingRight: 12,
  },
  dateText: {
    fontWeight: '600',
    marginBottom: 12,
    color: theme.colors.secondary,
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeColumn: {
    flex: 1,
  },
  timeDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.custom.neutral[200],
    marginHorizontal: 12,
  },
  timeValue: {
    fontWeight: 'bold',
    color: theme.colors.secondary,
    marginTop: 4,
    fontSize: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  locationText: {
    marginLeft: 4,
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  clockButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
  },
  clockOutButton: {
    backgroundColor: theme.colors.primary,
  },
  clockTime: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 28,
  },
  clockLabel: {
    color: 'white',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: theme.colors.secondary,
  },
  modalMessage: {
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.secondary,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
  },
  completedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
    gap: 8,
  },
  completedText: {
    color: theme.colors.custom.status.success,
    fontWeight: '600',
  },
});
