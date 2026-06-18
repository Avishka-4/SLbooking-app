import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { Colors, FontSize } from '../../lib/theme';

interface LoadingSpinnerProps {
  fullScreen?: boolean;
  message?: string;
  size?: 'small' | 'large';
}

export function LoadingSpinner({ fullScreen, message, size = 'large' }: LoadingSpinnerProps) {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <ActivityIndicator size={size} color={Colors.primary} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View style={skeletonStyles.card}>
      <View style={skeletonStyles.image} />
      <View style={skeletonStyles.content}>
        <View style={[skeletonStyles.line, { width: '60%' }]} />
        <View style={[skeletonStyles.line, { width: '40%', marginTop: 8 }]} />
        <View style={[skeletonStyles.line, { width: '80%', marginTop: 8 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  fullScreen: { flex: 1 },
  message: { fontSize: FontSize.sm, color: Colors.text.secondary },
});

const skeletonStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
  },
  image: {
    height: 180,
    backgroundColor: Colors.skeleton,
  },
  content: { padding: 16 },
  line: {
    height: 14,
    backgroundColor: Colors.skeleton,
    borderRadius: 7,
  },
});
