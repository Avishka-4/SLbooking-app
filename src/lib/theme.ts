export const Colors = {
  primary: '#1F7A5A',
  primaryDark: '#165B46',
  primaryDarker: '#123D32',
  primaryLight: '#CDE7DB',
  primaryLighter: '#EEF7F2',
  accent: '#C7A45A',

  background: '#F7F5EF',
  surface: '#FFFEFA',
  surfaceElevated: '#F1EEE5',
  surfaceDark: '#E7E1D4',

  text: {
    primary: '#16241F',
    secondary: '#53635C',
    tertiary: '#87938E',
    inverse: '#ffffff',
    link: '#1F7A5A',
  },

  destructive: '#d4183d',
  destructiveLight: '#fce7eb',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  success: '#1F7A5A',
  successLight: '#DCEFE5',
  info: '#3b82f6',
  infoLight: '#dbeafe',

  border: '#E4DED2',
  borderFocus: '#1F7A5A',
  borderLight: 'rgba(31,122,90,0.18)',

  overlay: 'rgba(18, 61, 50, 0.55)',
  overlayLight: 'rgba(18, 61, 50, 0.28)',

  tabBar: '#FFFEFA',
  tabBarBorder: '#EEE9DF',
  tabActive: '#1F7A5A',
  tabInactive: '#87938E',

  categories: {
    repair: '#D97706',
    lifestyle: '#2E8B68',
    business: '#35745E',
    land: '#5B7F4A',
  },

  categoryBg: {
    repair: '#FEF3C7',
    lifestyle: '#DFF2E8',
    business: '#E2EFEA',
    land: '#E8F0DF',
  },

  skeleton: '#e2e8f0',
  skeletonHighlight: '#f8fafc',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  '2xl': 28,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 38,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  primary: {
    shadowColor: '#1F7A5A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};
