import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';



import { useLanguage } from '../../utils/i18n';

// ... imports

type IconName = 'document-text-outline' | 'time-outline' | 'bar-chart-outline' | 'wallet-outline' | 'receipt-outline';

export const ServiceMenu = () => {
  const navigation = useNavigation<any>();
  const { t } = useLanguage();

  const menuItems: { id: string; label: string; icon: IconName; route: string }[] = [
    { id: 'leave', label: t('leave'), icon: 'document-text-outline', route: 'Leave' },
    { id: 'ot', label: t('ot'), icon: 'time-outline', route: 'OT' },
    { id: 'attendance', label: t('attendance'), icon: 'bar-chart-outline', route: 'Attendance' },
    { id: 'payroll', label: t('payrollTitle'), icon: 'wallet-outline', route: 'Payroll' },
    { id: 'expense', label: t('expense.menu'), icon: 'receipt-outline', route: 'Expense' },
  ];

  const handlePress = (route: string) => {
    // All routes that exist in navigation
    if (route === 'Leave' || route === 'OT' || route === 'Attendance' || route === 'Payroll' || route === 'Expense') {
      navigation.navigate(route);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.sectionTitle}>{t('service')}</Text>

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
    marginBottom: 24,
  },
  sectionTitle: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
    marginBottom: 16,
    fontSize: 18,
  },
  scrollContent: {
    paddingRight: 16,
  },
  item: {
    alignItems: 'center',
    marginRight: 16,
    width: 75,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  label: {
    textAlign: 'center',
    color: theme.colors.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
});
