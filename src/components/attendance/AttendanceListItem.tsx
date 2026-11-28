import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import dayjs from 'dayjs';
import { useLanguage } from '../../utils/i18n';
import { formatDateByLocale } from '../../utils/date';

interface AttendanceRecord {
  date: string;
  status: string;
  timeIn: string;
  timeOut: string;
}

interface Props {
  record: AttendanceRecord;
}

export const AttendanceListItem: React.FC<Props> = ({ record }) => {
  const { t, locale } = useLanguage();
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'ontime': return theme.colors.custom.status.success;
      case 'late': return theme.colors.custom.status.warning;
      case 'absent': return theme.colors.custom.status.error;
      default: return theme.colors.secondary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'ontime':
      case 'present': return t('onTime');
      case 'late': return t('late');
      case 'absent': return t('absent');
      case 'leave': return t('leave');
      case 'holiday': return t('holidayLeave');
      default: return status;
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.statusStrip, { backgroundColor: getStatusColor(record.status) }]} />
      <View style={styles.content}>
        <View style={styles.header}>
           <Text variant="titleMedium" style={styles.date}>
             {formatDateByLocale(locale, dayjs(record.date))}
           </Text>
           <View style={[styles.badge, { backgroundColor: getStatusColor(record.status) + '20' }]}>
             <Text variant="labelSmall" style={{ color: getStatusColor(record.status), fontWeight: 'bold' }}>
               {getStatusLabel(record.status)}
             </Text>
           </View>
        </View>
        
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text variant="labelSmall" color={theme.colors.secondary}>{t('clockIn')}</Text>
            <Text variant="bodyLarge" style={styles.time}>{record.timeIn}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.timeItem}>
            <Text variant="labelSmall" color={theme.colors.secondary}>{t('clockOut')}</Text>
            <Text variant="bodyLarge" style={styles.time}>{record.timeOut}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusStrip: {
    width: 6,
    height: '100%',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  date: {
    fontWeight: 'bold',
  },
  badge: {
     paddingHorizontal: 8,
     paddingVertical: 2,
     borderRadius: 4,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeItem: {
    flex: 1,
  },
  time: {
    fontWeight: 'bold',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: theme.colors.outlineVariant,
    marginHorizontal: 16,
  },
});
