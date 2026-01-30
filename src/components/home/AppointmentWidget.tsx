import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';

const appointments = [
  { id: 1, title: 'CEO Meeting', time: '10.30 AM - 11.30 AM' },
  { id: 2, title: 'ประชุม User Requirement', time: '01.30 PM - 02.30 PM' },
];

export const AppointmentWidget = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="labelLarge" style={styles.title}>Appointment</Text>
        <TouchableOpacity>
          <Text variant="bodySmall" style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>
      
      {appointments.map((item) => (
        <View key={item.id} style={styles.item}>
          <View style={styles.itemContent}>
            <Text variant="bodyLarge" style={styles.itemTitle}>{item.title}</Text>
            <Text variant="bodySmall" color={theme.colors.custom.neutral[500]}>
              {item.time}
            </Text>
          </View>
          <TouchableOpacity style={styles.menuButton}>
            <Text style={{ fontSize: 18, color: theme.colors.custom.neutral[500] }}>⋮</Text>
          </TouchableOpacity>
        </View>
      ))}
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
  seeAll: {
    color: theme.colors.secondary,
    textDecorationLine: 'underline',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.custom.neutral[100],
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontWeight: '600',
    color: theme.colors.secondary,
    marginBottom: 2,
  },
  menuButton: {
    padding: 8,
  },
});
