import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/types';
import { useAppSelector } from '../../hooks/redux';
import { useLocation } from '../../hooks/useLocation';
import { Ionicons } from '@expo/vector-icons';

import { useLanguage } from '../../utils/i18n';

// ... imports

export const ClockInCard = () => {
  const { t, locale } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();

  // Format date based on locale
  const currentDate = dayjs().locale(locale).format(locale === 'th' ? 'D MMMM BBBB' : 'D MMMM, YYYY');
  
  const { isClockedIn, clockInTime, clockOutTime, location: savedLocation } = useAppSelector((state) => state.attendance);
  const { location: currentLocation, address, loadingAddress } = useLocation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [displayTime, setDisplayTime] = useState(dayjs().format('HH:mm'));

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayTime(dayjs().format('HH:mm'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleClockPress = () => {
    if (isClockedIn) {
      setShowConfirmModal(true);
    } else {
      // @ts-ignore
      navigation.navigate('FaceScan', { mode: 'CLOCK_IN' });
    }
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
                {clockInTime ? `${clockInTime}` : '--:--'}
              </Text>
            </View>
            
            <View style={styles.timeDivider} />
            
            <View style={styles.timeColumn}>
              <Text variant="bodySmall" color={theme.colors.custom.neutral[600]}>
                {t('clockOut')}
              </Text>
              <Text variant="displaySmall" style={styles.timeValue}>
                {clockOutTime ? `${clockOutTime}` : '--:--'}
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
    marginTop: -40,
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
});
