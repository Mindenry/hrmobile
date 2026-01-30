import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { theme } from '../../utils/theme';

interface Props {
  markedDates: any;
  onDayPress: (day: any) => void;
}

export const AttendanceCalendar: React.FC<Props> = ({ markedDates, onDayPress }) => {
  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={onDayPress}
        markedDates={markedDates}
        theme={{
          todayTextColor: theme.colors.primary,
          selectedDayBackgroundColor: theme.colors.primary,
          arrowColor: theme.colors.primary,
          monthTextColor: theme.colors.primary,
          textDayFontFamily: 'Sarabun-Regular',
          textMonthFontFamily: 'Sarabun-Bold',
          textDayHeaderFontFamily: 'Sarabun-Medium',
        }}
        markingType={'custom'}
      />
      <View style={styles.legendContainer}>
        <LegendItem color={theme.colors.custom.status.success} label="Ontime" />
        <LegendItem color={theme.colors.custom.status.warning} label="Late" />
        <LegendItem color={theme.colors.custom.status.error} label="Absent" />
      </View>
    </View>
  );
};

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <View style={styles.legendItem}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <View style={{ marginLeft: 4 }}><Text>{label}</Text></View>
  </View>
);

import { Text } from '../common/Text'; // Moved down to avoid circular dep issue if any, but clean import is better at top. 
// Actually let's keep clean:

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outlineVariant,
    paddingTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
