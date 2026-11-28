import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../utils/i18n';

type IconName = 'document-text-outline' | 'time-outline' | 'bar-chart-outline' | 'wallet-outline';

export const ServiceMenu = () => {
  const navigation = useNavigation<any>();
  const { t } = useLanguage();

  const items: { id: string; label: string; icon: IconName; route: string }[] = [
    { id: 'leave', label: t('leave'), icon: 'document-text-outline', route: 'Leave' },
    { id: 'ot', label: t('ot'), icon: 'time-outline', route: 'OT' },
    { id: 'attendance', label: t('attendance'), icon: 'bar-chart-outline', route: 'Attendance' },
    { id: 'expense', label: t('expense.menu'), icon: 'wallet-outline', route: 'Expense' },
  ];

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => navigation.navigate(item.route)}
          style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={item.label}
        >
          <View style={styles.iconWrap}>
            <Ionicons name={item.icon} size={22} color={theme.colors.primary} />
          </View>
          <Text style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.custom.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    paddingVertical: 12,
    paddingHorizontal: 4,
    minHeight: 84,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.colors.custom.primary.lighter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  label: {
    color: theme.colors.custom.neutral[700],
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
