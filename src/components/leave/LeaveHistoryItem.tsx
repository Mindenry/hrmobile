import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { LeaveRequest } from '../../store/slices/leaveSlice';
import dayjs from 'dayjs';

interface Props {
  item: LeaveRequest;
}

export const LeaveHistoryItem: React.FC<Props> = ({ item }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return theme.colors.custom.status.success;
      case 'Rejected': return theme.colors.custom.status.error;
      default: return theme.colors.custom.status.warning;
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text variant="titleSmall" style={styles.type}>{item.type}</Text>
          <Text variant="bodySmall" style={{ color: getStatusColor(item.status), fontWeight: 'bold' }}>
            {item.status}
          </Text>
        </View>
        <Text variant="bodyMedium" color={theme.colors.secondary}>{item.reason}</Text>
        <Text variant="bodySmall" color={theme.colors.secondary} style={styles.date}>
          {dayjs(item.startDate).format('D MMM')} - {dayjs(item.endDate).format('D MMM YYYY')}
        </Text>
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
  badge: {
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
    marginBottom: 4,
  },
  type: {
    fontWeight: 'bold',
  },
  date: {
    marginTop: 8,
  },
});
