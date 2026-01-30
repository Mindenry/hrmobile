import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';

type IconName = 'document-text-outline' | 'time-outline' | 'bar-chart-outline' | 'wallet-outline';

const menuItems: { id: string; label: string; icon: IconName; route: string }[] = [
  { id: 'leave', label: 'Leave', icon: 'document-text-outline', route: 'Leave' },
  { id: 'ot', label: 'OT', icon: 'time-outline', route: 'OT' },
  { id: 'attendance', label: 'Attendance', icon: 'bar-chart-outline', route: 'Attendance' },
  { id: 'payroll', label: 'My Payroll', icon: 'wallet-outline', route: 'Payroll' },
];

export const ServiceMenu = () => {
  const navigation = useNavigation<any>();

  const handlePress = (route: string) => {
    // All routes that exist in navigation
    if (route === 'Leave' || route === 'OT' || route === 'Attendance') {
      navigation.navigate(route);
    }
    // Payroll - not implemented yet, could show alert or do nothing
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.sectionTitle}>Service</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {menuItems.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.item} 
            onPress={() => handlePress(item.route)}
          >
            <View style={styles.iconContainer}>
              <Ionicons name={item.icon} size={26} color="white" />
            </View>
            <Text variant="bodySmall" style={styles.label}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  scrollContent: {
    paddingRight: 16,
  },
  item: {
    alignItems: 'center',
    marginRight: 16,
    width: 70,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    textAlign: 'center',
    color: theme.colors.secondary,
    fontSize: 11,
  },
});
