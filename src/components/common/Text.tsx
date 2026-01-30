import React from 'react';
import { Text as PaperText, TextProps as PaperTextProps } from 'react-native-paper';
import { TextStyle, StyleSheet } from 'react-native';
import { theme } from '../../utils/theme';
import { VariantProp } from 'react-native-paper/lib/typescript/components/Typography/types';

interface Props extends PaperTextProps<never> {
  variant?: VariantProp<never>;
  children: React.ReactNode;
  style?: TextStyle;
  color?: string;
}

export const Text: React.FC<Props> = ({ 
  variant = 'bodyMedium', 
  style, 
  color,
  children, 
  ...props 
}) => {
  const customStyle: TextStyle = {
    color: color || theme.colors.onSurface,
  };

  return (
    <PaperText variant={variant} style={[customStyle, style]} {...props}>
      {children}
    </PaperText>
  );
};
