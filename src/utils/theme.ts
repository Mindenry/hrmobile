import { MD3LightTheme, configureFonts } from 'react-native-paper';

export const DO_NOT_USE_DIRECTLY_colors = {
  primary: {
    main: '#635BFF',
    light: '#8B85FF',
    lighter: '#EFEEFF',
    pressed: '#5148E5',
  },
  secondary: {
    main: '#111827',
    50: '#667085',
    100: '#344054',
    200: '#1D2939',
    300: '#0F1322',
  },
  neutral: {
    white: '#FFFFFF',
    50: '#F7F8FC',
    100: '#F0F1F6',
    200: '#E6E8F0',
    black: '#0B0F1A',
    800: '#171A2B',
    700: '#344054',
    600: '#667085',
    500: '#98A2B3',
  },
  greyscale: {
    100: '#E6E8F0',
    200: '#EEF0F6',
    300: '#F5F6FA',
  },
  status: {
    success: '#12A985',
    warning: '#E9A23B',
    error: '#E25563',
    info: '#3998E8',
  },
  shadow: {
    default: 'rgba(23, 26, 43, 0.06)',
    strong: 'rgba(23, 26, 43, 0.14)',
  },
  canvas: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F1F6',
  border: '#E6E8F0',
  inputBg: '#F0F1F6',
};

const fontConfig = {
  displayLarge: { fontFamily: 'Sarabun-Bold', fontSize: 32, lineHeight: 40 },
  displayMedium: { fontFamily: 'Sarabun-Bold', fontSize: 28, lineHeight: 36 },
  displaySmall: { fontFamily: 'Sarabun-Bold', fontSize: 22, lineHeight: 30 },
  headlineLarge: { fontFamily: 'Sarabun-Bold', fontSize: 22, lineHeight: 30 },
  headlineMedium: { fontFamily: 'Sarabun-Bold', fontSize: 20, lineHeight: 28 },
  headlineSmall: { fontFamily: 'Sarabun-Bold', fontSize: 18, lineHeight: 26 },
  titleLarge: { fontFamily: 'Sarabun-Bold', fontSize: 18, lineHeight: 26 },
  titleMedium: { fontFamily: 'Sarabun-Bold', fontSize: 16, lineHeight: 24 },
  titleSmall: { fontFamily: 'Sarabun-Medium', fontSize: 15, lineHeight: 22 },
  bodyLarge: { fontFamily: 'Sarabun-Regular', fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: 'Sarabun-Regular', fontSize: 15, lineHeight: 23 },
  bodySmall: { fontFamily: 'Sarabun-Regular', fontSize: 13.5, lineHeight: 20 },
  labelLarge: { fontFamily: 'Sarabun-Bold', fontSize: 16, lineHeight: 24 },
  labelMedium: { fontFamily: 'Sarabun-Medium', fontSize: 14, lineHeight: 20 },
  labelSmall: { fontFamily: 'Sarabun-Medium', fontSize: 12, lineHeight: 18 },
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: DO_NOT_USE_DIRECTLY_colors.primary.main,
    onPrimary: '#FFFFFF',
    primaryContainer: DO_NOT_USE_DIRECTLY_colors.primary.lighter,
    onPrimaryContainer: DO_NOT_USE_DIRECTLY_colors.primary.pressed,
    secondary: DO_NOT_USE_DIRECTLY_colors.secondary.main,
    onSecondary: '#FFFFFF',
    background: DO_NOT_USE_DIRECTLY_colors.canvas,
    surface: DO_NOT_USE_DIRECTLY_colors.surface,
    surfaceVariant: DO_NOT_USE_DIRECTLY_colors.surfaceMuted,
    onSurface: DO_NOT_USE_DIRECTLY_colors.neutral[800],
    onSurfaceVariant: DO_NOT_USE_DIRECTLY_colors.neutral[600],
    outline: DO_NOT_USE_DIRECTLY_colors.border,
    outlineVariant: DO_NOT_USE_DIRECTLY_colors.greyscale[200],
    error: DO_NOT_USE_DIRECTLY_colors.status.error,
    custom: DO_NOT_USE_DIRECTLY_colors,
  },
  fonts: configureFonts({ config: fontConfig }),
};
