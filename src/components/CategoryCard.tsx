import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Radius, FontSize, FontWeight, Shadow } from '../lib/theme';
import type { ListingCategory } from '../lib/types';

const CATEGORY_CONFIG: Record<string, {
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
  label: string;
}> = {
  rental: { icon: 'home', gradient: ['#10b981', '#059669'], label: 'Rentals' },
  business: { icon: 'briefcase', gradient: ['#3b82f6', '#2563eb'], label: 'Businesses' },
  land: { icon: 'map', gradient: ['#f59e0b', '#d97706'], label: 'Lands' },
  vehicle: { icon: 'car', gradient: ['#8b5cf6', '#7c3aed'], label: 'Vehicles' },
  lifestyle: { icon: 'heart', gradient: ['#ec4899', '#db2777'], label: 'Lifestyle' },
  tutoring: { icon: 'school', gradient: ['#06b6d4', '#0891b2'], label: 'Tutoring' },
};

interface CategoryCardProps {
  category: ListingCategory | string;
  onPress: () => void;
  size?: 'sm' | 'md';
}

export function CategoryCard({ category, onPress, size = 'md' }: CategoryCardProps) {
  const config = CATEGORY_CONFIG[category];
  if (!config) return null;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.card, size === 'sm' && styles.cardSm, Shadow.sm]}
      onPress={handlePress}
      activeOpacity={0.85}
    >
      <LinearGradient
        colors={config.gradient}
        style={[styles.iconWrap, size === 'sm' && styles.iconWrapSm]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons
          name={config.icon}
          size={size === 'sm' ? 20 : 26}
          color="#fff"
        />
      </LinearGradient>
      <Text style={[styles.label, size === 'sm' && styles.labelSm]}>{config.label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    minWidth: 76,
  },
  cardSm: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    minWidth: 64,
    gap: 6,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSm: { width: 40, height: 40, borderRadius: 12 },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
    textAlign: 'center',
  },
  labelSm: { fontSize: 10 },
});
