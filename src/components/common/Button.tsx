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
    borderRadius: 12,
    marginVertical: 4,
  },
  label: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 15,
    lineHeight: 22,
    paddingVertical: 2,
  },
});
