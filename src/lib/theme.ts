export const Colors = {
  primary: '#10b981',
  primaryDark: '#059669',
  primaryDarker: '#047857',
  primaryLight: '#d1fae5',
  primaryLighter: '#f0fdf4',
  accent: '#34d399',

  background: '#f8fafc',
  surface: '#ffffff',
  surfaceElevated: '#f1f5f9',
  surfaceDark: '#e2e8f0',

  text: {
    primary: '#0f172a',
    secondary: '#475569',
    tertiary: '#94a3b8',
    inverse: '#ffffff',
    link: '#10b981',
  },

  destructive: '#d4183d',
  destructiveLight: '#fce7eb',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  success: '#10b981',
  successLight: '#d1fae5',
  info: '#3b82f6',
  infoLight: '#dbeafe',

  border: '#e2e8f0',
  borderFocus: '#10b981',
  borderLight: 'rgba(16,185,129,0.2)',

  overlay: 'rgba(15, 23, 42, 0.5)',
  overlayLight: 'rgba(15, 23, 42, 0.3)',

  tabBar: '#ffffff',
  tabBarBorder: '#f1f5f9',
  tabActive: '#10b981',
  tabInactive: '#94a3b8',

  categories: {
    rental: '#10b981',
    business: '#3b82f6',
    land: '#f59e0b',
    vehicle: '#8b5cf6',
    lifestyle: '#ec4899',
    tutoring: '#06b6d4',
  },

  categoryBg: {
    rental: '#d1fae5',
    business: '#dbeafe',
    land: '#fef3c7',
    vehicle: '#ede9fe',
    lifestyle: '#fce7f3',
    tutoring: '#cffafe',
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
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};
