import { MD3LightTheme, configureFonts } from 'react-native-paper';

export const DO_NOT_USE_DIRECTLY_colors = {
  primary: {
    main: '#E87A41',      // TakoHR Orange
    light: '#F5A87A',
    lighter: '#FFF3ED',
    pressed: '#D06A35',
  },
  secondary: {
    main: '#2D3E50',      // TakoHR Dark Blue
    50: '#8A9BAB',
    100: '#5C7285',
    200: '#3D5266',
    300: '#1E313D',
  },
  neutral: {
    white: '#FFFFFF',
    50: '#F8F9FA',
    100: '#F2F2F2',
    200: '#E8E8E8',
    black: '#000000',
    800: '#1A1A1A',
    700: '#4A4A4A',
    600: '#6B6B6B',
    500: '#9E9E9E',
  },
  greyscale: {
    100: '#D1D1D1',
    200: '#DFDFDF',
    300: '#EBEBEB',
  },
  status: {
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
  },
  shadow: {
    default: 'rgba(0, 0, 0, 0.08)',
    strong: 'rgba(0, 0, 0, 0.16)',
  },
  inputBg: '#5A6B7A',     // Dark gray for inputs like in design
};

const fontConfig = {
  displayLarge: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 28,
    lineHeight: 36,
  },
  displayMedium: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 24,
    lineHeight: 32,
  },
  displaySmall: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  headlineLarge: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  headlineMedium: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  headlineSmall: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  titleLarge: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  titleMedium: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  titleSmall: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  bodyLarge: {
    fontFamily: 'Sarabun-Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: 'Sarabun-Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  labelLarge: {
    fontFamily: 'Sarabun-Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  labelMedium: {
    fontFamily: 'Sarabun-Medium',
    fontSize: 15,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: 'Sarabun-Light',
    fontSize: 14,
    lineHeight: 20,
  },
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: DO_NOT_USE_DIRECTLY_colors.primary.main,
    onPrimary: '#FFFFFF',
    secondary: DO_NOT_USE_DIRECTLY_colors.secondary.main,
    background: DO_NOT_USE_DIRECTLY_colors.neutral.white,
    surface: DO_NOT_USE_DIRECTLY_colors.neutral.white,
    error: DO_NOT_USE_DIRECTLY_colors.status.error,
    // Add custom color properties to be used in components
    custom: DO_NOT_USE_DIRECTLY_colors,
  },
  fonts: configureFonts({config: fontConfig}),
};
