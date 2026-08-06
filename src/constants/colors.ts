import {Appearance, useColorScheme} from 'react-native';

export const LightColors = {
  primary: '#1A8A6D',
  primaryDark: '#16735B',
  primaryLight: '#E8F5F0',
  primaryLighter: '#D1ECE3',
  primaryHover: '#16735B',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSecondary: '#F5F5F5',
  surfaceTertiary: '#E5E5E5',
  textPrimary: '#171717',
  textSecondary: '#525252',
  textTertiary: '#A3A3A3',
  textInverse: '#FFFFFF',
  textLink: '#16735B',
  text: '#171717',
  border: '#E5E5E5',
  borderStrong: '#D4D4D4',
  borderFocus: '#1A8A6D',
  success: '#10B981',
  successLight: '#ECFDF5',
  successText: '#047857',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  warningText: '#B45309',
  error: '#EF4444',
  errorLight: '#FEF2F2',
  errorText: '#B91C1C',
  info: '#3B82F6',
  infoLight: '#EFF6FF',
  infoText: '#1D4ED8',
  card: '#FFFFFF',
  cardBorder: '#E5E5E5',
  inputBg: '#FFFFFF',
  inputBorder: '#D4D4D4',
  inputFocusBorder: '#1A8A6D',
  placeholder: '#A3A3A3',
  disabled: '#E5E5E5',
  disabledText: '#737373',
  overlay: 'rgba(0, 0, 0, 0.5)',
  shadow: 'rgba(0, 0, 0, 0.1)',
  statusBar: 'dark' as const,
  white: '#FFFFFF',
  black: '#000000',
  gray: '#737373',
  darkGray: '#404040',
  lightGray: '#F5F5F5',
  red: '#EF4444',
  green: '#10B981',
  yellow: '#F59E0B',
  primaryText: '#FFFFFF',
};

export const DarkColors = {
  primary: '#4DB6AC',
  primaryDark: '#74C6AB',
  primaryLight: '#0A2E25',
  primaryLighter: '#0E4537',
  primaryHover: '#74C6AB',
  background: '#0A0A0A',
  surface: '#171717',
  surfaceElevated: '#262626',
  surfaceSecondary: '#262626',
  surfaceTertiary: '#404040',
  textPrimary: '#FAFAFA',
  textSecondary: '#A3A3A3',
  textTertiary: '#737373',
  textInverse: '#0A0A0A',
  textLink: '#74C6AB',
  text: '#FAFAFA',
  border: '#37474F',
  borderStrong: '#404040',
  borderFocus: '#4DB6AC',
  success: '#10B981',
  successLight: '#047857',
  successText: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#B45309',
  warningText: '#FFFBEB',
  error: '#EF4444',
  errorLight: '#B91C1C',
  errorText: '#FEF2F2',
  info: '#3B82F6',
  infoLight: '#1D4ED8',
  infoText: '#EFF6FF',
  card: '#171717',
  cardBorder: '#37474F',
  inputBg: '#262626',
  inputBorder: '#525252',
  inputFocusBorder: '#4DB6AC',
  placeholder: '#737373',
  disabled: '#404040',
  disabledText: '#737373',
  overlay: 'rgba(0, 0, 0, 0.7)',
  shadow: 'rgba(0, 0, 0, 0.3)',
  statusBar: 'light' as const,
  white: '#FFFFFF',
  black: '#000000',
  gray: '#A3A3A3',
  darkGray: '#ECEFF1',
  lightGray: '#1E1E1E',
  red: '#EF4444',
  green: '#10B981',
  yellow: '#F59E0B',
  primaryText: '#000000',
};

export type ColorScheme = typeof LightColors;

const resolveThemeColors = () =>
  Appearance.getColorScheme() === 'dark' ? DarkColors : LightColors;

export const COLORS = new Proxy({} as ColorScheme, {
  get: (_target, prop: string) => resolveThemeColors()[prop as keyof ColorScheme],
}) as ColorScheme;

export {resolveThemeColors};

export const useThemeColors = () => {
  const scheme = useColorScheme();
  return scheme === 'dark' ? DarkColors : LightColors;
};

export const useTheme = () => {
  const colors = useColorScheme() === 'dark' ? DarkColors : LightColors;
  const isDark = useColorScheme() === 'dark';
  return {colors, isDark};
};

export default COLORS;
