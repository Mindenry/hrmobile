import React from 'react';
import { View, StyleSheet, ViewStyle, Pressable } from 'react-native';
import { theme } from '../../utils/theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  padded?: boolean;
}

export const AppCard = ({ children, style, onPress, padded = true }: Props) => {
  const content = (
    <View style={[styles.card, padded && styles.padded, style]}>{children}</View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.custom.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.custom.border,
    shadowColor: theme.colors.custom.shadow.strong,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 1,
  },
  padded: {
    padding: 16,
  },
  pressed: {
    opacity: 0.85,
  },
});
