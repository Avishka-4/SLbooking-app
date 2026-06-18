import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, FontSize, FontWeight } from '../../lib/theme';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: Colors.primaryLight, text: Colors.primaryDarker },
  secondary: { bg: Colors.surfaceElevated, text: Colors.text.secondary },
  success: { bg: Colors.successLight, text: Colors.primaryDarker },
  warning: { bg: Colors.warningLight, text: '#92400e' },
  destructive: { bg: Colors.destructiveLight, text: Colors.destructive },
  info: { bg: Colors.infoLight, text: '#1d4ed8' },
  neutral: { bg: '#f1f5f9', text: Colors.text.secondary },
};

export function Badge({ label, variant = 'primary', size = 'md', style }: BadgeProps) {
  const { bg, text } = variantStyles[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }, size === 'sm' && styles.sm, style]}>
      <Text style={[styles.text, { color: text }, size === 'sm' && styles.textSm]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  sm: { paddingHorizontal: 7, paddingVertical: 2 },
  text: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  textSm: { fontSize: 10 },
});
