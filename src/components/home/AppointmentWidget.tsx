import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { useLanguage } from '../../utils/i18n';
import { appointmentApi, Appointment } from '../../api/appointment.api';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { MainTabParamList } from '../../navigation/types';

export const AppointmentWidget = () => {
  const { t, locale } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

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
    setLoading(true);
    try {
      const today = dayjs().startOf('day');
      const nextWeek = today.add(7, 'days');
      
      const data = await appointmentApi.getMyAppointments(
        today.toISOString(),
        nextWeek.toISOString()
      );
      
      const upcoming = data.filter(apt => 
        dayjs(apt.startDate).isAfter(dayjs().subtract(1, 'day'))
      ).slice(0, 5);
      
      setAppointments(upcoming);
    } catch (error) {
      console.error('Fetch appointments error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: string) => {
    return dayjs(date).format('HH:mm');
  };

  const isToday = (date: string) => {
    return dayjs(date).isSame(dayjs(), 'day');
  };

  const isPast = (date: string) => {
    return dayjs(date).isBefore(dayjs());
  };

  if (loading) {
    return null;
  }

  if (appointments.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="labelLarge" style={styles.title}>{t('appointment')}</Text>
        <TouchableOpacity 
          onPress={() => {
            // @ts-ignore
            navigation.navigate('Appointments');
          }}
          activeOpacity={0.7}
        >
          <View style={styles.seeAllContainer}>
            <Text variant="bodySmall" style={styles.seeAll}>{t('seeAll')}</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.secondary} />
          </View>
        </TouchableOpacity>
      </View>
      
      <View style={styles.listContainer}>
        {appointments.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.item, isPast(item.endDate) && styles.pastItem]}
            onPress={() => {
              // @ts-ignore
              navigation.navigate('AppointmentDetail', { id: item.id });
            }}
            activeOpacity={0.7}
          >
            {/* Date Column */}
            <View style={styles.dateColumn}>
              <Text variant="displaySmall" style={styles.dateNumber}>
                {dayjs(item.startDate).format('DD')}
              </Text>
              <Text variant="labelSmall" style={styles.dayName}>
                {dayjs(item.startDate).format('ddd').toUpperCase()}
              </Text>
              {isToday(item.startDate) && (
                <View style={styles.todayBadge}>
                  <Text variant="labelSmall" style={styles.todayText}>{t('today')}</Text>
                </View>
              )}
            </View>
            
            {/* Divider */}
            <View style={styles.itemDivider} />
            
            {/* Content */}
            <View style={styles.itemContent}>
              <Text variant="bodyLarge" style={styles.itemTitle} numberOfLines={1}>
                {locale === 'th' && item.titleTh ? item.titleTh : item.title}
              </Text>
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={14} color={theme.colors.custom.neutral[600]} />
                <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} style={styles.infoText}>
                  {formatTime(item.startDate)} - {formatTime(item.endDate)}
                </Text>
              </View>
              {item.location && (
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={14} color={theme.colors.custom.neutral[600]} />
                  <Text variant="bodySmall" color={theme.colors.custom.neutral[600]} numberOfLines={1} style={styles.infoText}>
                    {item.location}
                  </Text>
                </View>
              )}
            </View>
            
            {/* Participants Badge */}
            <View style={styles.participantsBadge}>
              <Ionicons name="people-outline" size={16} color={theme.colors.primary} />
              <Text variant="labelSmall" style={styles.participantsText}>
                {item.participants.length}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  seeAllContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAll: {
    color: theme.colors.secondary,
    fontWeight: '500',
    fontSize: 13,
  },
  listContainer: {
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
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
});
