import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../../components/common/Text';
import { theme } from '../../utils/theme';
import { useLanguage } from '../../utils/i18n';
import { appointmentApi, Appointment } from '../../api/appointment.api';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from '../../navigation/types';
import dayjs from 'dayjs';
import { CustomAlert } from '../../components/common/CustomAlert';

export const AppointmentsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const { t, locale } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alert, setAlert] = useState<{ visible: boolean; message: string; type?: 'success' | 'error' }>({
    visible: false,
    message: '',
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchAppointments();
    }, [])
  );

  const fetchAppointments = async () => {
    try {
      const data = await appointmentApi.getMyAppointments();
      const sorted = data.sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );
      setAppointments(sorted);
    } catch (error) {
      console.error('Fetch appointments error:', error);
      setAlert({ visible: true, message: t('errorFetchingData'), type: 'error' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAppointments();
  };

  const formatTime = (date: string) => {
    return dayjs(date).format('HH:mm');
  };

  const isPast = (date: string) => {
    return dayjs(date).isBefore(dayjs());
  };

  const isToday = (date: string) => {
    return dayjs(date).isSame(dayjs(), 'day');
  };

  const groupByDate = (apps: Appointment[]) => {
    const groups: { [key: string]: Appointment[] } = {};
    apps.forEach(app => {
      const dateKey = dayjs(app.startDate).format('YYYY-MM-DD');
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(app);
    });
    return groups;
  };

  const formatGroupDate = (dateKey: string) => {
    const d = dayjs(dateKey);
    if (locale === 'th') {
      const beYear = d.year() + 543;
      return `${d.format('DD MMMM')} ${beYear}`;
    }
    return d.format('MMMM DD, YYYY');
  };

  const groupedAppointments = groupByDate(appointments);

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
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {Object.keys(groupedAppointments).length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color={theme.colors.custom.neutral[400]} />
            <Text variant="bodyLarge" style={styles.emptyText}>{t('noAppointments')}</Text>
          </View>
        ) : (
          Object.keys(groupedAppointments).map((dateKey) => (
            <View key={dateKey} style={styles.dateGroup}>
              <Text variant="titleMedium" style={styles.dateHeader}>
                {formatGroupDate(dateKey)}
              </Text>
              {groupedAppointments[dateKey].map((app) => (
                <TouchableOpacity
                  key={app.id}
                  style={[styles.item, isPast(app.endDate) && styles.pastItem]}
                  onPress={() => navigation.navigate('AppointmentDetail', { id: app.id })}
                  activeOpacity={0.7}
                >
                  {/* Date Column */}
                  <View style={styles.dateColumn}>
                    <Text variant="displaySmall" style={styles.dateNumber}>
                      {dayjs(app.startDate).format('DD')}
                    </Text>
                    <Text variant="labelSmall" style={styles.dayName}>
                      {dayjs(app.startDate).format('ddd').toUpperCase()}
                    </Text>
                    {isToday(app.startDate) && (
                      <View style={styles.todayBadge}>
                        <Text variant="labelSmall" style={styles.todayText}>{t('today')}</Text>
                      </View>
                    )}
                  </View>
                  
                  {/* Divider */}
                  <View style={styles.itemDivider} />
                  
                  {/* Content */}
                  <View style={styles.itemContent}>
                    <Text variant="bodyLarge" style={styles.itemTitle} numberOfLines={2}>
                      {locale === 'th' && app.titleTh ? app.titleTh : app.title}
                    </Text>
                    <View style={styles.infoRow}>
                      <Ionicons name="time-outline" size={14} color={theme.colors.custom.neutral[600]} />
                      <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} style={styles.infoText}>
                        {formatTime(app.startDate)} - {formatTime(app.endDate)}
                      </Text>
                    </View>
                    {app.location && (
                      <View style={styles.infoRow}>
                        <Ionicons name="location-outline" size={14} color={theme.colors.custom.neutral[600]} />
                        <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} numberOfLines={1} style={styles.infoText}>
                          {app.location}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  {/* Participants Badge */}
                  <View style={styles.participantsBadge}>
                    <Ionicons name="people-outline" size={16} color={theme.colors.primary} />
                    <Text variant="labelSmall" style={styles.participantsText}>
                      {app.participants.length}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    color: theme.colors.secondary,
    fontWeight: '600',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  pastItem: {
    opacity: 0.6,
  },
  dateColumn: {
    alignItems: 'center',
    minWidth: 50,
  },
  dateNumber: {
    fontWeight: 'bold',
    color: theme.colors.secondary,
    fontSize: 24,
    lineHeight: 28,
  },
  dayName: {
    color: theme.colors.custom.neutral[600],
    marginTop: 2,
    fontSize: 10,
  },
  todayBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  todayText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '600',
  },
  itemDivider: {
    width: 1,
    height: 50,
    backgroundColor: theme.colors.custom.neutral[200],
    marginHorizontal: 16,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontWeight: '600',
    color: theme.colors.secondary,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    marginLeft: 6,
    fontSize: 12,
  },
  participantsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.custom.primary.lighter,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  participantsText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: theme.colors.custom.neutral[500],
    marginTop: 16,
  },
});
