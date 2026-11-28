import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text } from '../common/Text';
import { theme } from '../../utils/theme';
import { LeaveType } from '../../store/slices/leaveSlice';
import { useLanguage } from '../../utils/i18n';

interface Props {
  balances: LeaveType[];
}

export const LeaveBalanceCard: React.FC<Props> = ({ balances }) => {
  const { t } = useLanguage();
  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.title}>{t('leaveBalances')}</Text>
      <View style={styles.grid}>
        {balances.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={[styles.indicator, { backgroundColor: item.color }]} />
            <Text variant="displaySmall" style={{ color: item.color }}>{item.remaining}</Text>
            <Text variant="bodySmall" style={styles.label}>{item.name}</Text>
            <Text variant="bodySmall" color={theme.colors.secondary}>{t('used')}: {item.used}/{item.quota}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  item: {
    width: '31%', // 3 items per row roughly
    backgroundColor: theme.colors.surface,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  label: {
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: 'bold',
  },
});
