import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}

export function StarRating({ rating, maxStars = 5, size = 16, interactive, onRate }: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        const star = half ? 'star-half' : filled ? 'star' : 'star-outline';
        return interactive ? (
          <TouchableOpacity key={i} onPress={() => onRate?.(i + 1)}>
            <Ionicons name={star} size={size} color={filled || half ? '#f59e0b' : Colors.border} />
          </TouchableOpacity>
        ) : (
          <Ionicons key={i} name={star} size={size} color={filled || half ? '#f59e0b' : Colors.border} />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
