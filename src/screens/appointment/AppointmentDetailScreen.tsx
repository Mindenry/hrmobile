import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useLanguage } from '../../utils/i18n';
import { appointmentApi, Appointment } from '../../api/appointment.api';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from '../../navigation/types';
import dayjs from 'dayjs';
import { CustomAlert } from '../../components/common/CustomAlert';
import { useAppSelector } from '../../hooks/redux';

export const AppointmentDetailScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const route = useRoute<any>();
  const { t, locale } = useLanguage();
  const { user } = useAppSelector(state => state.auth);
  const appointmentId = route.params?.id;
  
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState<{ visible: boolean; message: string; type?: 'success' | 'error' }>({
    visible: false,
    message: '',
  });

  useEffect(() => {
    fetchAppointment();
  }, [appointmentId]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchAppointment();
    }, [appointmentId])
  );

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const appointment = await appointmentApi.getAppointmentById(appointmentId);
      if (appointment) {
        setAppointment(appointment);
      } else {
        setAlert({ visible: true, message: t('appointmentNotFound'), type: 'error' });
      }
    } catch (error) {
      console.error('Fetch appointment error:', error);
      setAlert({ visible: true, message: t('errorFetchingData'), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (date: string) => {
    const d = dayjs(date);
    if (locale === 'th') {
      const beYear = d.year() + 543;
      return `${d.format('DD MMMM')} ${beYear} ${d.format('HH:mm')} น.`;
    }
    return d.format('MMMM DD, YYYY HH:mm');
  };

  const formatDate = (date: string) => {
    const d = dayjs(date);
    if (locale === 'th') {
      const beYear = d.year() + 543;
      return `${d.format('DD MMMM')} ${beYear}`;
    }
    return d.format('MMMM DD, YYYY');
  };

  const formatTime = (date: string) => {
    return dayjs(date).format('HH:mm');
  };

  const handleAccept = async () => {
    try {
      const result = await appointmentApi.updateParticipantStatus(appointmentId, 'ACCEPTED');
      if (result.success) {
        setAlert({ visible: true, message: t('appointmentAccepted'), type: 'success' });
        fetchAppointment();
      }
    } catch (error) {
      setAlert({ visible: true, message: t('errorUpdatingStatus'), type: 'error' });
    }
  };

  const handleDecline = async () => {
    try {
      const result = await appointmentApi.updateParticipantStatus(appointmentId, 'DECLINED');
      if (result.success) {
        setAlert({ visible: true, message: t('appointmentDeclined'), type: 'success' });
        fetchAppointment();
      }
    } catch (error) {
      setAlert({ visible: true, message: t('errorUpdatingStatus'), type: 'error' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return '#22C55E';
      case 'DECLINED': return '#EF4444';
      case 'PENDING': return '#EAB308';
      default: return theme.colors.custom.neutral[500];
    }
  };

  const currentParticipant = appointment?.participants.find(p => p.userId === user?.id);
  const isCreator = appointment?.createdBy === user?.id;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text variant="labelLarge" style={styles.headerTitle}>{t('appointment')}</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text>{t('loading')}</Text>
        </View>
      </View>
    );
  }

  if (!appointment) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text variant="labelLarge" style={styles.headerTitle}>{t('appointment')}</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text>{t('appointmentNotFound')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Dark Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text variant="labelLarge" style={styles.headerTitle}>{t('appointment')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        {/* Appointment Information Card */}
        <View style={styles.card}>
          <Text variant="labelLarge" style={styles.sectionTitle}>{t('appointmentInformation')}</Text>

          {/* Title */}
          <View style={{ marginBottom: 16 }}>
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('title')}</Text>
            <Text variant="bodyLarge" style={styles.infoValue}>
              {locale === 'th' && appointment.titleTh ? appointment.titleTh : appointment.title}
            </Text>
          </View>

          {/* Description */}
          {appointment.description && (
            <View style={{ marginBottom: 16 }}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('description')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {appointment.description}
              </Text>
            </View>
          )}

          {/* Date and Time */}
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('startDate')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {formatDate(appointment.startDate)}
              </Text>
              <Text variant="bodySmall" color={theme.colors.primary} style={{ marginTop: 2 }}>
                {formatTime(appointment.startDate)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('endDate')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {formatDate(appointment.endDate)}
              </Text>
              <Text variant="bodySmall" color={theme.colors.primary} style={{ marginTop: 2 }}>
                {formatTime(appointment.endDate)}
              </Text>
            </View>
          </View>

          {/* Location */}
          {appointment.location && (
            <View style={{ marginTop: 12 }}>
              <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('location')}</Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {appointment.location}
              </Text>
            </View>
          )}

          {/* Created By */}
          <View style={{ marginTop: 12 }}>
            <Text variant="labelSmall" color={theme.colors.custom.neutral[500]}>{t('createdBy')}</Text>
            <Text variant="bodyMedium" style={styles.infoValue}>
              {locale === 'th' && appointment.creator.firstNameTh
                ? `${appointment.creator.firstNameTh} ${appointment.creator.lastNameTh}`
                : `${appointment.creator.firstName} ${appointment.creator.lastName}`}
            </Text>
          </View>
        </View>

        {/* Participants Card */}
        <View style={styles.card}>
          <Text variant="labelLarge" style={styles.sectionTitle}>
            {t('participants')} ({appointment.participants.length})
          </Text>

          {appointment.participants.map((participant, index) => (
            <View key={participant.id} style={[styles.participantItem, index < appointment.participants.length - 1 && styles.participantBorder]}>
              <View style={styles.participantInfo}>
                <Text variant="bodyMedium" style={styles.participantName}>
                  {locale === 'th' && participant.user.firstNameTh
                    ? `${participant.user.firstNameTh} ${participant.user.lastNameTh}`
                    : `${participant.user.firstName} ${participant.user.lastName}`}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(participant.status) }]}>
                  <Text variant="labelSmall" style={styles.statusText}>
                    {participant.status === 'ACCEPTED' ? t('accepted') :
                     participant.status === 'DECLINED' ? t('declined') : t('pending')}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        {!isCreator && currentParticipant && currentParticipant.status === 'PENDING' && (
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={handleAccept}
            >
              <Ionicons name="checkmark-circle" size={20} color="white" />
              <Text variant="labelLarge" style={styles.actionButtonText}>
                {t('accept')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.declineButton]}
              onPress={handleDecline}
            >
              <Ionicons name="close-circle" size={20} color="white" />
              <Text variant="labelLarge" style={styles.actionButtonText}>
                {t('decline')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <CustomAlert
        visible={alert.visible}
        title={alert.type === 'error' ? t('error') : t('success')}
        message={alert.message}
        onClose={() => setAlert({ ...alert, visible: false })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: theme.colors.secondary,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  infoValue: {
    marginTop: 4,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  participantItem: {
    paddingVertical: 12,
  },
  participantBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
    marginBottom: 4,
  },
  participantInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  participantName: {
    flex: 1,
    color: theme.colors.secondary,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 11,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#22C55E',
  },
  declineButton: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});
