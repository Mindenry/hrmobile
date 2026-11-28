import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from './Text';
import { theme } from '../../utils/theme';

interface Props {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const SectionTitle = ({ title, actionLabel, onAction }: Props) => {
  return (
    <View style={styles.row}>
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text variant="labelMedium" style={styles.action}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: theme.colors.custom.neutral[800],
    fontSize: 17,
    fontWeight: '700',
  },
  action: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
