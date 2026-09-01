import React, { useRef } from 'react';
import { Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Radius, FontSize, FontWeight, Shadow } from '../lib/theme';
import type { ListingCategory } from '../lib/types';
import { AnimatedIconGlow } from './AnimatedIconGlow';

const CATEGORY_CONFIG: Record<string, {
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
  label: string;
}> = {
  repair: { icon: 'construct', gradient: ['#1F7A5A', '#165B46'], label: 'Repair Services' },
  lifestyle: { icon: 'sparkles', gradient: ['#2E8B68', '#1F6B50'], label: 'Lifestyle' },
  business: { icon: 'briefcase', gradient: ['#35745E', '#245743'], label: 'Businesses' },
  land: { icon: 'map', gradient: ['#5B7F4A', '#42623A'], label: 'Lands' },
};

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface CategoryCardProps {
  category: ListingCategory | string;
  onPress: () => void;
  size?: 'sm' | 'md';
}

export function CategoryCard({ category, onPress, size = 'md' }: CategoryCardProps) {
  const config = CATEGORY_CONFIG[category];
  const pressScale = useRef(new Animated.Value(1)).current;
  if (!config) return null;

  const animatePress = (toValue: number) => {
    Animated.spring(pressScale, {
      toValue,
      useNativeDriver: true,
      speed: 30,
      bounciness: 6,
    }).start();
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <AnimatedTouchableOpacity
      style={[
        styles.card,
        size === 'sm' && styles.cardSm,
        Shadow.sm,
        { transform: [{ scale: pressScale }] },
      ]}
      onPress={handlePress}
      onPressIn={() => animatePress(0.94)}
      onPressOut={() => animatePress(1)}
      activeOpacity={0.96}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${config.label}`}
    >
      <AnimatedIconGlow
        size={size === 'sm' ? 40 : 52}
        borderRadius={size === 'sm' ? 12 : 16}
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
      </AnimatedIconGlow>
      <Text style={[styles.label, size === 'sm' && styles.labelSm]}>{config.label}</Text>
    </AnimatedTouchableOpacity>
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
