import React from 'react';
import { Button as PaperButton, ButtonProps } from 'react-native-paper';
import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../../utils/theme';

interface Props extends Omit<ButtonProps, 'theme'> {
  mode?: 'text' | 'outlined' | 'contained' | 'elevated' | 'contained-tonal';
  style?: ViewStyle;
  labelStyle?: TextStyle;
  children: React.ReactNode;
}

export const Button: React.FC<Props> = ({ 
  mode = 'contained',
  style,
  labelStyle,
  children,
  ...props 
}) => {
  return (
    <PaperButton 
      mode={mode} 
      style={[styles.button, style]} 
      labelStyle={[styles.label, labelStyle]}
      theme={{ colors: { primary: theme.colors.primary } }}
      {...props}
    >
      {children}
    </PaperButton>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    marginVertical: 4,
  },
  label: {
    fontFamily: 'Sarabun-Medium',
    fontSize: 16,
    lineHeight: 24,
    paddingVertical: 2,
  },
});
